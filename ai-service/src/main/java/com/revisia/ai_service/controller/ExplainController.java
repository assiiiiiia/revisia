package com.revisia.ai_service.controller;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.revisia.ai_service.client.GeminiClient;
import com.revisia.ai_service.dto.ExplainRequest;

@RestController
@RequestMapping("/api/ai")
public class ExplainController {

    private static final Logger log = LoggerFactory.getLogger(ExplainController.class);

    private final GeminiClient gemini;
    private final ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor();

    public ExplainController(GeminiClient gemini) {
        this.gemini = gemini;
    }

    @PostMapping(value = "/explain", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> explain(@RequestBody ExplainRequest req) {
        SseEmitter emitter = new SseEmitter(120_000L);
        String prompt = buildPrompt(req);

        pool.execute(() -> {
            try {
                gemini.stream(prompt, text -> send(emitter, "chunk", Map.of("t", text)));
                send(emitter, "done", Map.of("ok", true));
            } catch (Exception e) {
                // also happens when the student leaves the page: the send fails and Gemini is cut
                log.warn("Explanation stopped: {}", e.getMessage());
                try {
                    send(emitter, "error", Map.of("message", "generation failed"));
                } catch (Exception ignored) { }
            }
            emitter.complete();
        });

        return ResponseEntity.ok()
                .header("Cache-Control", "no-cache")
                .header("X-Accel-Buffering", "no")
                .body(emitter);
    }

    private void send(SseEmitter emitter, String event, Object data) {
        try {
            emitter.send(SseEmitter.event().name(event).data(data, MediaType.APPLICATION_JSON));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private String buildPrompt(ExplainRequest req) {
        List<String> options = req.options() == null ? List.of() : req.options();
        StringBuilder list = new StringBuilder();
        for (int i = 0; i < options.size(); i++) {
            list.append((char) ('A' + i)).append(") ").append(cut(options.get(i), 500)).append('\n');
        }
        String chosen = label(options, req.selectedIndex(), "(no answer given)");
        String correct = label(options, req.correctIndex(), "?");
        String language = "fr".equalsIgnoreCase(req.language()) ? "French" : "English";

        return """
                You are a kind, clear tutor. A student got this multiple-choice question wrong.

                QUESTION: %s
                OPTIONS:
                %s
                STUDENT ANSWER: %s
                CORRECT ANSWER: %s
                TEACHER NOTE: %s

                In 3 to 5 short sentences, explain why the correct answer is right and why the
                student's answer is not. Be encouraging. Use plain text only: no markdown, no lists.
                Write in %s.
                """.formatted(cut(req.question(), 1500), list, chosen, correct,
                cut(req.teacherExplanation(), 1500), language);
    }

    private String label(List<String> options, int index, String fallback) {
        return index >= 0 && index < options.size()
                ? (char) ('A' + index) + ") " + cut(options.get(index), 500)
                : fallback;
    }

    private String cut(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max) : s;
    }
}