
package com.revisia.ai_service.controller;

import com.revisia.ai_service.dto.GenerateRequest;
import com.revisia.ai_service.service.QuestionGenerationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final QuestionGenerationService questionGenerationService;

    public AiController(
            QuestionGenerationService questionGenerationService) {
        this.questionGenerationService = questionGenerationService;
    }

    @PostMapping("/generate")
    public List<Object> generate(@RequestBody GenerateRequest req) {
        return questionGenerationService.generateQuestions(req);
    }
}
