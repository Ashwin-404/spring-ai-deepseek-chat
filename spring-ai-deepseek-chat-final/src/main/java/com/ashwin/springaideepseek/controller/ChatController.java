package com.ashwin.springaideepseek.controller;

import com.ashwin.springaideepseek.dto.ChatHistoryResponse;
import com.ashwin.springaideepseek.dto.ChatRequest;
import com.ashwin.springaideepseek.dto.ChatResponse;
import jakarta.validation.Valid;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final PromptTemplate promptTemplate;
    private final ChatClient chatClient;
    private final ChatMemory chatMemory;

    public ChatController(
            ChatClient.Builder builder,
            ChatMemory chatMemory,
            PromptTemplate promptTemplate) {
        this.chatMemory = chatMemory;
        this.promptTemplate = promptTemplate;
        this.chatClient = builder
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .build();
    }

    @PostMapping
    public ChatResponse chat(@Valid @RequestBody ChatRequest request) {
        String role = switch (request.role().trim().toLowerCase()) {
            case "java" -> "Java programming tutor";
            case "sql" -> "SQL tutor";
            case "general" -> "general AI assistant";
            default -> "helpful AI assistant";
        };

        String systemPrompt = promptTemplate.render(Map.of("role", role));

        String answer = chatClient.prompt()
                .system(systemPrompt)
                .user(request.message())
                .advisors(advisor -> advisor.param(
                        ChatMemory.CONVERSATION_ID,
                        request.conversationId()))
                .call()
                .content();

        return new ChatResponse(answer == null ? "The AI did not return a response." : answer);
    }

    @GetMapping("/{conversationId}/history")
    public ChatHistoryResponse getConversationHistory(@PathVariable String conversationId) {
        List<ChatHistoryResponse.ChatMessageResponse> history = chatMemory.get(conversationId)
                .stream()
                .map(this::toHistoryMessage)
                .toList();
        return new ChatHistoryResponse(conversationId, history);
    }

    private ChatHistoryResponse.ChatMessageResponse toHistoryMessage(Message message) {
        String role = message.getMessageType().name().toLowerCase();
        return new ChatHistoryResponse.ChatMessageResponse(role, message.getText());
    }

    @DeleteMapping("/{conversationId}")
    public Map<String, String> clearConversation(@PathVariable String conversationId) {
        chatMemory.clear(conversationId);
        return Map.of(
                "message", "Conversation cleared successfully",
                "conversationId", conversationId);
    }
}
