package com.ashwin.springaideepseek.dto;

import jakarta.validation.constraints.NotBlank;

public record ChatRequest(
        @NotBlank String conversationId,
        @NotBlank String role,
        @NotBlank String message
) {
}
