<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <!-- Back Button -->
    <div class="mb-6">
      <button
        @click="$router.back()"
        class="flex items-center text-emerald-600 dark:text-emerald-400 hover:underline"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 011.414 1.414L6.414 9H15a1 1 0 110 2H6.414l3.293 3.293a1 1 0 010 1.414z" clip-rule="evenodd" />
        </svg>
        Back
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-10">
      <div class="animate-spin h-8 w-8 mx-auto rounded-full border-t-2 border-b-2 border-emerald-500"></div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="text-center py-4 text-red-500">
      {{ error }}
    </div>

    <!-- Post -->
    <div v-else-if="post" :class="[
      'backdrop-blur-sm rounded-xl border shadow-xl overflow-hidden',
      isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-100/90 border-slate-300'
    ]">
      <!-- Header -->
      <div class="p-6">
        <div class="flex items-center space-x-3 mb-4">
          <!-- Avatar -->
          <img
            v-if="post.author?.avatarUrl"
            :src="getAuthorAvatar(post.author)"
            :alt="post.author.name || 'User'"
            class="w-12 h-12 rounded-full object-cover"
          >
          <div
            v-else
            :class="[
              'w-12 h-12 rounded-full flex items-center justify-center font-bold',
              isDark ? 'bg-emerald-500' : 'bg-emerald-600'
            ]"
          >
            {{ post.author?.initials || 'U' }}
          </div>
          <div>
            <p :class="['font-medium', isDark ? 'text-white' : 'text-slate-900']">
              {{ post.author?.name || 'Anonymous' }}
            </p>
            <p :class="['text-sm', isDark ? 'text-slate-400' : 'text-slate-500']">
              {{ post.author?.role || 'User' }} • {{ formatDate(post.createdAt) }}
            </p>
          </div>
        </div>

        <!-- Title & Content -->
        <h1 :class="['text-3xl font-bold mb-4', isDark ? 'text-white' : 'text-slate-900']">
          {{ post.title || 'Untitled Post' }}
        </h1>
        <p :class="['text-lg mb-6', isDark ? 'text-slate-300' : 'text-slate-700']">
          {{ post.description || 'No description' }}
        </p>
        <div :class="['prose prose-lg max-w-none', isDark ? 'prose-invert' : '']">
          <p>{{ post.content }}</p>
        </div>

        <!-- Image -->
        <img
          v-if="post.imageUrl"
          :src="getPostImageUrl(post.imageUrl)"
          alt="Post"
          class="w-full h-96 object-cover mt-4 rounded-lg"
        />

        <!-- Stats -->
        <div class="flex items-center justify-between mt-6 pt-6 border-t" :class="isDark ? 'border-slate-700' : 'border-slate-200'">
          <div class="flex items-center space-x-4">
            <div class="flex -space-x-1">
              <div
                v-for="reaction in getTopReactions(post)"
                :key="reaction.emoji"
                class="w-7 h-7 rounded-full bg-slate-700/50 flex items-center justify-center text-lg ring-2 ring-slate-800 transform hover:scale-110 transition-transform cursor-pointer"
                :title="`${reaction.count} ${reaction.emoji}`"
              >
                {{ reaction.emoji }}
              </div>
            </div>
            <span :class="isDark ? 'text-slate-400' : 'text-slate-500'">
              {{ getTotalReactions(post) }} reactions
            </span>
          </div>
          <div :class="isDark ? 'text-slate-400' : 'text-slate-500'">
            {{ Array.isArray(post.comments) ? post.comments.length : 0 }} comments
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="px-6 py-4 border-t" :class="isDark ? 'border-slate-700' : 'border-slate-200'">
        <div class="flex items-center space-x-6">
          <div class="relative group/reactions">
            <button
              @click="showReactionPicker(post)"
              class="flex items-center space-x-2 px-3 py-2 rounded-xl transition-all"
              :class="isDark ? 'text-slate-300 hover:bg-slate-700/50' : 'text-slate-600 hover:bg-slate-200/50'"
            >
              <ThumbsUp class="w-5 h-5" />
              <span>Like</span>
            </button>
            <div
              v-if="showReactionPickerFor === post.id"
              class="absolute bottom-full left-0 mb-2 bg-slate-800 rounded-full shadow-lg border border-slate-700 p-2 z-50"
              @mouseenter="cancelReactionHideTimer"
              @mouseleave="hideReactionPicker"
            >
              <div class="flex space-x-1">
                <button
                  v-for="emoji in reactionEmojis"
                  :key="emoji"
                  @click="addReaction(post, emoji)"
                  class="w-8 h-8 flex items-center justify-center rounded-full text-xl hover:scale-125 transition-transform"
                  :class="isDark ? 'hover:bg-slate-700/50' : 'hover:bg-slate-200/50'"
                >
                  {{ emoji }}
                </button>
              </div>
            </div>
          </div>

          <button
            @click="toggleFavorite(post)"
            :class="[
              'flex items-center space-x-2 px-4 py-2 rounded-xl transition-all',
              post.isFavorite
                ? 'text-amber-400 bg-amber-500/10'
                : isDark ? 'text-slate-300 hover:bg-slate-700/50' : 'text-slate-600 hover:bg-slate-200/50'
            ]"
          >
            <Star class="w-5 h-5" :class="{ 'fill-current': post.isFavorite }" />
            <span>{{ post.isFavorite ? 'Favorited' : 'Favorite' }}</span>
          </button>

          <button
            @click="sharePost(post)"
            :class="[
              'flex items-center space-x-2 px-4 py-2 rounded-xl transition-all',
              isDark ? 'text-slate-300 hover:bg-slate-700/50' : 'text-slate-600 hover:bg-slate-200/50'
            ]"
          >
            <Share2 class="w-5 h-5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      <!-- Comments -->
      <div class="p-6 border-t" :class="isDark ? 'border-slate-700' : 'border-slate-200'">
        <!-- Add Comment -->
        <div class="flex space-x-3 mb-6">
          <img
            v-if="authStore.user?.avatarUrl"
            :src="authStore.user.avatarUrl"
            alt="You"
            class="w-10 h-10 rounded-full object-cover"
          >
          <div
            v-else
            :class="[
              'w-10 h-10 rounded-full flex items-center justify-center font-medium',
              isDark ? 'bg-slate-700' : 'bg-slate-600'
            ]"
          >
            {{ authStore.user?.initials || 'U' }}
          </div>
          <div class="flex-1">
            <textarea
              v-model="newCommentText"
              placeholder="Write a comment..."
              rows="2"
              class="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
              :class="isDark
                ? 'bg-slate-700 border-slate-600 focus:ring-emerald-500 text-white'
                : 'bg-slate-100 border-slate-300 focus:ring-emerald-600 text-slate-900'
              "
            />
            <div class="flex justify-end mt-2">
              <button
                @click="handleAddComment"
                :disabled="!newCommentText.trim()"
                class="px-4 py-1 rounded-lg text-sm font-medium"
                :class="newCommentText.trim()
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                "
              >
                Comment
              </button>
            </div>
          </div>
        </div>

        <!-- Comments List -->
        <div class="space-y-4">
          <div
            v-for="comment in (post.comments || [])"
            :key="comment.id"
            class="border-l-2 pl-4 ml-2"
            :class="isDark ? 'border-slate-700' : 'border-slate-200'"
          >
            <div class="flex items-start space-x-3">
              <img
                v-if="comment.author?.avatarUrl"
                :src="getAuthorAvatar(comment.author)"
                :alt="comment.author.name"
                class="w-8 h-8 rounded-full object-cover"
              >
              <div
                v-else
                :class="[
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold',
                  isDark ? 'bg-slate-700' : 'bg-slate-600'
                ]"
              >
                {{ comment.author?.initials || 'U' }}
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2">
                  <span :class="isDark ? 'text-white' : 'text-slate-900'">
                    {{ comment.author?.name || 'Unknown' }}
                  </span>
                  <span :class="isDark ? 'text-slate-400' : 'text-slate-500'">
                    {{ formatDate(comment.createdAt) }}
                  </span>
                </div>
                <p :class="isDark ? 'text-slate-300' : 'text-slate-700'">{{ comment.text }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Not Found -->
    <div v-else class="text-center py-16">
      <h3 class="text-xl font-medium text-white">Post not found</h3>
      <p class="text-slate-400">The post you're looking for doesn't exist or has been removed.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useFeedStore } from '../stores/feed';
import { useAuthStore } from '../stores/auth';
import { useThemeStore } from '../stores/theme';
import { useNotificationStore } from '../stores/notification';
import { ThumbsUp, Star, Share2 } from 'lucide-vue-next';
import { apiClient } from '../api';

const route = useRoute();
const feedStore = useFeedStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const notificationStore = useNotificationStore();

const isDark = computed(() => themeStore.isDark);
const loading = ref(false);
const error = ref<string | null>(null);
const newCommentText = ref('');
const showReactionPickerFor = ref<number | null>(null);

// Post ID
const postId = computed(() => {
  const id = Number(route.params.id);
  if (isNaN(id)) {
    error.value = 'Invalid post ID';
    return null;
  }
  return id;
});

const post = ref<any>(null);

// Format date
const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString();
  } catch {
    return 'Invalid Date';
  }
};

// Image URL
const getPostImageUrl = (url: string) => {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
  if (url.startsWith('http')) return url;
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
};

// Avatar URL
const getAuthorAvatar = (author: any) => {
  if (!author?.avatarUrl) return '';
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
  return `${baseUrl}${author.avatarUrl.startsWith('/') ? '' : '/'}${author.avatarUrl}`;
};

// Reactions
const reactionEmojis = ['👍', '❤️', '😊', '🎉', '👏', '🔥'];
const getTopReactions = (p: any) => {
  return (p.reactions || [])
    .sort((a: any, b: any) => (b.count || 0) - (a.count || 0))
    .slice(0, 3);
};
const getTotalReactions = (p: any) => {
  return (p.reactions || []).reduce((sum: number, r: any) => sum + (r.count || 0), 0);
};

// Reaction picker
let reactionHideTimer: number | null = null;
const cancelReactionHideTimer = () => {
  if (reactionHideTimer) clearTimeout(reactionHideTimer);
};
const showReactionPicker = (p: any) => {
  showReactionPickerFor.value = p.id;
};
const hideReactionPicker = () => {
  reactionHideTimer = window.setTimeout(() => {
    showReactionPickerFor.value = null;
  }, 300);
};

// Load post
// PostDetailPage.vue
onMounted(async () => {
  if (!postId.value) return;

  loading.value = true;
  error.value = null;

  try {
    const response = await apiClient.get(`/content/posts/${postId.value}`);
    const foundPost = response.data;

    if (!foundPost?.id) {
      error.value = 'Post not found.';
      return;
    }

    // ✅ Fix author
    if (!foundPost.author) {
      foundPost.author = {
        id: 0,
        name: 'Anonymous',
        email: '',
        role: 'USER',
        initials: 'U',
        avatarUrl: null
      };
    }

    // ✅ Fix comments
    if (!Array.isArray(foundPost.comments)) {
      foundPost.comments = [];
    }

    // ✅ Fix reactions
    if (!Array.isArray(foundPost.reactions)) {
      foundPost.reactions = []; // or convert map to list
    }

    post.value = foundPost;
  } catch (err: any) {
    if (err.response?.status === 404) {
      error.value = 'Post not found.';
    } else {
      error.value = 'Failed to load post.';
    }
    console.error('Fetch error:', err);
  } finally {
    loading.value = false;
  }
});

// Actions
const addReaction = async (p: any, emoji: string) => {
  try {
    await feedStore.reactToPost(p.id, emoji);
    notificationStore.addNotification({
      type: 'system',
      message: `You reacted with ${emoji}`,
      link: `/feed/${p.id}`
    });
  } catch (err: any) {
    error.value = err.message;
  }
};

const toggleFavorite = async (p: any) => {
  try {
    await feedStore.toggleFavorite(p.id);
  } catch (err: any) {
    error.value = err.message;
  }
};

const sharePost = async (p: any) => {
  try {
    await feedStore.sharePost(p.id);
    notificationStore.addNotification({
      type: 'system',
      message: 'Shared!',
      link: '/feed'
    });
  } catch (err: any) {
    error.value = err.message;
  }
};

const handleAddComment = () => {
  if (post.value?.id && newCommentText.value.trim()) {
    feedStore.addComment(post.value.id, newCommentText.value)
      .then(() => newCommentText.value = '')
      .catch((err: any) => error.value = err.message);
  }
};
</script>