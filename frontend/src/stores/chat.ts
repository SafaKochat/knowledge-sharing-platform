import { defineStore } from 'pinia';
import { chatApi } from '../api/chat';
import { getSocketService } from '../services/socket.service';
import { useAuthStore } from '../stores/auth';
import type {
  Chat,
  Message,
  Reaction,
  MessagePreview,
  User,
  ReactionRequest,
  SendMessageRequest
} from '../types/chat';

const socketService = getSocketService();

interface ChatState {
  chats: Chat[];
  currentChat: Chat | null;
  messages: Message[];
  unreadCount: number;
  onlineUsers: Set<number>;
  showDiscussionPanel: boolean;
  socketsInitialized: boolean;
}

export const useChatStore = defineStore('chat', {
  state: (): ChatState => ({
    chats: [],
    currentChat: null,
    messages: [],
    unreadCount: 0,
    onlineUsers: new Set<number>(),
    showDiscussionPanel: false,
    socketsInitialized: false
  }),

  actions: {
    // ✅ Fetch all chats for current user
    async fetchChats() {
      const authStore = useAuthStore();
      const userId = authStore.user?.id;

      if (!userId) {
        throw new Error("User not authenticated");
      }

      this.chats = await chatApi.getAllChats(userId);
      this.calculateUnreadCount();

      if (!this.socketsInitialized && authStore.accessToken) {
        socketService.connect(() => {
          this.setupSocketListeners(); // ✅ Only runs after successful connection
        });
        this.socketsInitialized = true;
      }
    },

    // ✅ Fetch a specific chat by ID
async fetchChat(chatId: number) {
  try {
    this.currentChat = await chatApi.getChatById(chatId);
    this.messages = await chatApi.getChatMessages(chatId);
    await chatApi.markAsRead(chatId);
    this.calculateUnreadCount();
  } catch (error: any) {
    console.error('Failed to fetch chat:', error);
    alert(`Failed to load chat: ${error.message || 'Server error'}`);
    this.currentChat = null;
    this.messages = [];
  }
},

    // ✅ Create 1:1 chat
    async createChat(participantIds: number[]) {
      try {
        const chat = await chatApi.createChat(participantIds);
        this.chats.unshift(chat);
        return chat;
      } catch (error) {
        console.error('Failed to create chat:', error);
        throw error;
      }
    },

    // ✅ Create group chat
    async createGroup(name: string, participantIds: number[]) {
      try {
        const chat = await chatApi.createGroupChat(name, participantIds);
        this.chats.unshift(chat);
        return chat;
      } catch (error) {
        console.error('Failed to create group:', error);
        throw error;
      }
    },

    // ✅ Delete a chat
    async deleteChat(chatId: number) {
      await chatApi.deleteChat(chatId);
      this.chats = this.chats.filter((c: Chat) => c.id !== chatId);
      if (this.currentChat?.id === chatId) {
        this.currentChat = null;
      }
    },

    // ✅ Send a message
    async sendMessage(text: string, replyTo?: Message) {
      if (!this.currentChat) return;

      const request: SendMessageRequest = {
        text,
        replyToId: replyTo?.id
      };

      await chatApi.sendMessage(this.currentChat.id, request);
    },

    // ✅ Send a file
    async sendFile(file: File) {
      if (!this.currentChat) return;

      const { url } = await chatApi.uploadFile(this.currentChat.id, file);
      await chatApi.sendMessage(this.currentChat.id, {
        text: file.name,
        attachmentUrl: url
      });
    },

    // ✅ Delete a message
    async deleteMessage(messageId: number) {
      if (!this.currentChat) return;
      await chatApi.deleteMessage(this.currentChat.id, messageId);
      this.messages = this.messages.filter((m: Message) => m.id !== messageId);
    },

    // ✅ Toggle reaction on a message
    async toggleReaction(message: Message, emoji: string) {
      if (!this.currentChat) return;

      const request: ReactionRequest = {
        messageId: message.id,
        emoji
      };

      await chatApi.toggleReaction(this.currentChat.id, request);
    },

    // ✅ Add a new message (from socket or local)
    addMessage(chatId: number, message: Omit<Message, 'id' | 'createdAt' | 'isRead'>) {
      const chat = this.chats.find((c: Chat) => c.id === chatId);
      if (!chat) return;

      const newMessage: Message = {
        ...message,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        isRead: message.isSent || false
      };

      if (!chat.messages) {
        chat.messages = [];
      }

      chat.messages.push(newMessage);
      chat.lastActivity = newMessage.createdAt;
      chat.lastMessage = {
        id: newMessage.id,
        text: newMessage.text,
        sender: newMessage.sender,
        createdAt: newMessage.createdAt,
        isRead: newMessage.isRead
      };

      if (!newMessage.isSent) {
        chat.unreadCount++;
        this.calculateUnreadCount();
      }
    },

    // ✅ Calculate total unread count
    calculateUnreadCount() {
      this.unreadCount = this.chats.reduce((sum, chat) => sum + chat.unreadCount, 0);
    },

    // ✅ Mark chat as read
    markChatAsRead(chatId: number) {
      const chat = this.chats.find((c: Chat) => c.id === chatId);
      if (!chat) return;

      chat.messages?.forEach(message => {
        if (!message.isRead && !message.isSent) {
          message.isRead = true;
        }
      });

      chat.unreadCount = 0;
      this.calculateUnreadCount();
    },

    // ✅ Setup WebSocket listeners
    setupSocketListeners() {
       // In chatStore.setupSocketListeners()
socketService.subscribe('/topic/chat', (incoming: any) => {
  if (incoming.chatId === this.currentChat?.id) {
    this.addMessage(incoming.chatId, {
      ...incoming,
      text: incoming.content,
      sender: incoming.sender,
      isSent: false,
      reactions: []
    });
  }
});

      socketService.subscribe('/topic/reaction', (incoming: any) => {
        const reaction: Reaction = {
          ...incoming,
          messageId: incoming.messageId,
          createdAt: incoming.createdAt || new Date().toISOString()
        };

        const message = this.messages.find((m: Message) => m.id === reaction.messageId);
        if (message) {
          if (!message.reactions) {
            message.reactions = [];
          }
          message.reactions.push(reaction);
        }
      });

      socketService.subscribe('/topic/presence', (update: { userId: number; online: boolean }) => {
        if (update.online) {
          this.onlineUsers.add(update.userId);
        } else {
          this.onlineUsers.delete(update.userId);
        }

        this.chats.forEach((chat: Chat) => {
          chat.participants.forEach((p: User) => {
            if (p.id === update.userId) {
              p.online = update.online;
              if (!update.online) {
                p.lastSeen = new Date().toISOString();
              }
            }
          });
        });
      });
    }
  },

  getters: {
    latestMessages: (state: ChatState) => {
      return state.chats
        .map((chat: Chat) => {
          const lastMessage = chat.messages?.[chat.messages.length - 1];
          if (!lastMessage) return null;
          return {
            id: lastMessage.id,
            chatId: chat.id,
            sender: lastMessage.sender,
            preview: lastMessage.text.length > 30
              ? lastMessage.text.substring(0, 30) + '...'
              : lastMessage.text,
            time: lastMessage.createdAt,
            unread: !lastMessage.isRead && !lastMessage.isSent
          };
        })
        .filter(Boolean);
    },

    getChatById: (state) => (id: number) => {
      return state.chats.find((chat: Chat) => chat.id === id);
    },

    isUserOnline: (state) => (userId: number) => {
      return state.onlineUsers.has(userId);
    },

    getParticipantStatus: (state) => (userId: number) => {
      if (state.onlineUsers.has(userId)) return 'online';

      const chat = state.currentChat;
      if (!chat) return 'offline';

      const participant = chat.participants.find((p: User) => p.id === userId);
      return participant?.lastSeen
        ? `last seen ${new Date(participant.lastSeen).toLocaleTimeString()}`
        : 'offline';
    }
  }
});