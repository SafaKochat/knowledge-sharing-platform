// src/main/java/com/imbус/knowledge/Content_Management/dto/ReactionResponse.java
package com.imbus.knowledge.Content_Management.dto;

import com.imbus.knowledge.User_Management.dto.UserSummaryDto;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReactionResponse {
    private String emoji;
    private Long count;  // ✅ Changed from int to Long
    private UserSummaryDto user;
}