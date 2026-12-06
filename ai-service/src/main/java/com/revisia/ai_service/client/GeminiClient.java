package com.revisia.ai_service.client;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class GeminiClient {

    private final RestClient client;
    private final String apiKey;
    private final String model;
    private final JsonParser parser = JsonParserFactory.getJsonParser();

    public GeminiClient(@Value("${gemini.api-key}") String apiKey,
                        @Value("${gemini.model}") String model) {
        this.client = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .build();
        this.apiKey = apiKey;
        this.model = model;
    }

    @SuppressWarnings("unchecked")
    public String generate(String prompt) {
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of("responseMimeType", "application/json"));

        Map<String, Object> res = client.post()
                .uri("/models/{model}:generateContent", model)
                .header("x-goog-api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(Map.class);

        var candidates = (List<Map<String, Object>>) res.get("candidates");
        var content = (Map<String, Object>) candidates.get(0).get("content");
        var parts = (List<Map<String, Object>>) content.get("parts");
        return (String) parts.get(0).get("text");
    }

    /** Streams the answer: onText is called with every piece of text Gemini sends. */
    public void stream(String prompt, Consumer<String> onText) {
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));

        client.post()
                .uri("/models/{model}:streamGenerateContent?alt=sse", model)
                .header("x-goog-api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .exchange((request, response) -> {
                    if (response.getStatusCode().isError()) {
                        throw new IllegalStateException("Gemini answered " + response.getStatusCode());
                    }
                    try (BufferedReader reader = new BufferedReader(
                            new InputStreamReader(response.getBody(), StandardCharsets.UTF_8))) {
                        String line;
                        while ((line = reader.readLine()) != null) {
                            if (!line.startsWith("data:")) continue;
                            String text = textOf(line.substring(5).trim());
                            if (!text.isEmpty()) onText.accept(text);
                        }
                    }
                    return null;
                });
    }

    // one SSE line from Gemini -> the text it carries
    @SuppressWarnings("unchecked")
    private String textOf(String json) {
        Map<String, Object> chunk = parser.parseMap(json);
        var candidates = (List<Map<String, Object>>) chunk.get("candidates");
        if (candidates == null || candidates.isEmpty()) return "";
        var content = (Map<String, Object>) candidates.get(0).get("content");
        if (content == null) return "";
        var parts = (List<Map<String, Object>>) content.get("parts");
        if (parts == null) return "";

        StringBuilder sb = new StringBuilder();
        for (var part : parts) {
            Object text = part.get("text");
            if (text != null && !Boolean.TRUE.equals(part.get("thought"))) sb.append(text);
        }
        return sb.toString();
    }
}