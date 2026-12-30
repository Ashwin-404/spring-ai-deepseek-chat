package com.ashwin.springaideepseek.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    @GetMapping("/api/health")
    public Map<String, String> health() {
        return Map.of(
                "status", "UP",
                "application", "Spring AI DeepSeek Chat",
                "model", "deepseek-r1-8k");
    }
}
