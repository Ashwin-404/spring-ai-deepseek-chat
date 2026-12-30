package com.ashwin.springaideepseek.dto;

import java.util.List;

public record ChatHistoryResponse(
        String conversationId,
        List<ChatMessageResponse> messages
) {
    public record ChatMessageResponse(String role, String content) {
    }
}
