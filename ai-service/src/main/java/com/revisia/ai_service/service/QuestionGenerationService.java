
package com.revisia.ai_service.service;

import com.revisia.ai_service.client.GeminiClient;
import com.revisia.ai_service.dto.GenerateRequest;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuestionGenerationService {

    private final GeminiClient gemini;

    private final JsonParser parser =
            JsonParserFactory.getJsonParser();

    public QuestionGenerationService(GeminiClient gemini) {
        this.gemini = gemini;
    }

    public List<Object> generateQuestions(GenerateRequest req) {

        // Limit the course text to 30,000 characters
        String text = req.text().length() > 30000
                ? req.text().substring(0, 30000)
                : req.text();

        // Construct the prompt sent to Gemini
        String prompt = """
                You are a teaching assistant. From the course below, write %d multiple-choice questions
                of %s difficulty. Write them in the same language as the course.
                Each question has exactly 4 options and exactly one correct option.
                Reply ONLY with a JSON array, in this format:
                [{"text":"question","options":["A","B","C","D"],"correctIndex":0,"explanation":"why this answer is correct"}]

                COURSE:
                %s
                """.formatted(
                req.count(),
                req.difficulty(),
                text
        );

        // Send the prompt to Gemini
        String json = gemini.generate(prompt)
                .replace("```json", "")
                .replace("```", "")
                .trim();

        // Parse Gemini's JSON response
        return parser.parseList(json);
    }
}
