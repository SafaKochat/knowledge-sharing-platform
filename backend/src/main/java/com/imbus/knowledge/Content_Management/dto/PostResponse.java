// PostResponse.java
package com.imbus.knowledge.Content_Management.dto;

import com.imbus.knowledge.Content_Management.entities.Post;
import com.imbus.knowledge.User_Management.dto.UserSummaryDto;
import com.imbus.knowledge.User_Management.entities.UserRole;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PostResponse {
    private Long id;
    private String content;
    private String imageUrl;
    private String title;
    private String description;
    private String category;
    private int viewCount;
    private int likeCount;
    private int shareCount;
    private Set<String> tags;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private UserSummaryDto author;
    private boolean isFavorite;
    private List<ReactionResponse> reactions;
    private List<CommentResponse> comments;
    private Integer favorites;  // ← Count, not list
    private Integer shares;     // ← Count, not list
    private String linkUrl;
    private LinkPreviewDto linkPreview;

    /**
     * Factory method to convert Post entity to PostResponse DTO.
     * Only include data that was fetched (e.g., via @EntityGraph).
     */
    // PostResponse.java
    // PostResponse.java
    public static PostResponse fromEntity(Post post, boolean isFavorite, Map<String, Long> reactionCounts) {
        if (post == null) return null;

        return PostResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .imageUrl(post.getImageUrl())
                .category(post.getCategory())
                .description(post.getDescription())
                .viewCount(post.getViewCount())
                .likeCount(post.getLikeCount())
                .shareCount(post.getShareCount())
                .tags(post.getTags() != null ? post.getTags() : Set.of())
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .linkUrl(post.getLinkUrl())


                // ✅ Safe author
                .author(post.getAuthor() != null
                        ? UserSummaryDto.fromUser(post.getAuthor())
                        : UserSummaryDto.builder()
                        .id(0L)
                        .name("Anonymous")
                        .role(UserRole.USER)
                        .build()
                )

                .isFavorite(isFavorite)

                // ✅ Safe comments
                // PostResponse.java
                .comments(post.getComments() != null
                        ? post.getComments().stream()
                        .map(c -> CommentResponse.builder()
                                .id(c.getId())
                                .text(c.getText())
                                .createdAt(c.getCreatedAt())
                                .author(c.getAuthor() != null
                                        ? UserSummaryDto.fromUser(c.getAuthor())
                                        : UserSummaryDto.builder().name("Deleted User").role(UserRole.USER).build()
                                )
                                .build())
                        .collect(Collectors.toList())
                        : List.of())

                // ✅ Use reaction counts map
                .reactions(reactionCounts != null ? reactionCounts.entrySet().stream()
                        .map(e -> ReactionResponse.builder()
                                .emoji(e.getKey())
                                .count(e.getValue())
                                .build())
                        .collect(Collectors.toList()) : List.of())

                // ✅ Counts
                .favorites(post.getFavorites() != null ? post.getFavorites().size() : 0)
                .shares(post.getShareCount())

                .build();
    }

    // Overload for backward compatibility
    public static PostResponse fromEntity(Post post, boolean isFavorite) {
        return fromEntity(post, isFavorite, null);
    }}