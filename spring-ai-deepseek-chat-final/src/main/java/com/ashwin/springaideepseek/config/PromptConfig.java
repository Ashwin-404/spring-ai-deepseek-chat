package com.ashwin.springaideepseek.config;

import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class PromptConfig {

    @Bean
    public PromptTemplate tutorPromptTemplate() {
        return new PromptTemplate("""
                You are a {role}.
                Answer the user's questions in simple English.
                Explain step by step when needed and provide examples whenever useful.
                If you are unsure about something, say so clearly.
                """);
    }
}
