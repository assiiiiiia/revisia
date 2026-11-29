package com.revisia.ai_service;

import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final GeminiClient gemini;
    private final JsonParser parser = JsonParserFactory.getJsonParser();

    public AiController(GeminiClient gemini) {
        this.gemini = gemini;
    }

    @PostMapping("/generate")
    public List<Object> generate(@RequestBody GenerateRequest req) {
        String text = req.text().length() > 30000 ? req.text().substring(0, 30000) : req.text();

        String prompt = """
                You are a teaching assistant. From the course below, write %d multiple-choice questions
                of %s difficulty. Write them in the same language as the course.
                Each question has exactly 4 options and exactly one correct option.
                Reply ONLY with a JSON array, in this format:
                [{"text":"question","options":["A","B","C","D"],"correctIndex":0,"explanation":"why this answer is correct"}]

                COURSE:
                %s
                """.formatted(req.count(), req.difficulty(), text);

        String json = gemini.generate(prompt)
                .replace("```json", "").replace("```", "").trim();
        return parser.parseList(json);
    }
}