package com.revisia.quiz_service.client;

import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.revisia.quiz_service.dto.QuestionDto;

import java.util.List;
import java.util.Map;

@Component
public class AiClient {

    private final RestClient client;

    public AiClient(@LoadBalanced RestClient.Builder builder) {
        this.client = builder.baseUrl("http://ai-service").build();
    }

    public List<QuestionDto> generate(String text, String difficulty, int count) {
        return client.post()
                .uri("/api/ai/generate")
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("text", text, "difficulty", difficulty, "count", count))
                .retrieve()
                .body(new ParameterizedTypeReference<List<QuestionDto>>() {});
    }
}