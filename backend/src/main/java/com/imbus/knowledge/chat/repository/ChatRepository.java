// src/main/java/com/imbus/knowledge/chat/repository/ChatRepository.java
package com.imbus.knowledge.chat.repository;

import com.imbus.knowledge.chat.entities.Chat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRepository extends JpaRepository<Chat, Long> {

    // Find chat by ID + participant (access control)
    @Query("SELECT c FROM Chat c JOIN c.participants p WHERE c.id = :chatId AND p.id = :userId")
    Optional<Chat> findByIdAndParticipantId(
            @Param("chatId") Long chatId,
            @Param("userId") Long userId
    );

    // Find all chats for a user
    @Query("SELECT c FROM Chat c JOIN c.participants p WHERE p.id = :userId ORDER BY c.lastActivity DESC")
    List<Chat> findByParticipants_Id(@Param("userId") Long userId);

    // Check if user is in chat
    @Query("SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END " +
            "FROM Chat c JOIN c.participants p WHERE c.id = :chatId AND p.id = :userId")
    boolean existsByIdAndParticipantsId(
            @Param("chatId") Long chatId,
            @Param("userId") Long userId
    );

    // Load chat with participants (for DTO)
    @Query("SELECT c FROM Chat c LEFT JOIN FETCH c.participants WHERE c.id = :chatId")
    Optional<Chat> findByIdWithParticipants(@Param("chatId") Long chatId);
}