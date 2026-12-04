
package com.revisia.quiz_service.controller;

import com.revisia.quiz_service.entity.Quiz;
import com.revisia.quiz_service.service.QuizService;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping(
        value = "/upload",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> upload(
            @RequestParam MultipartFile file,
            @RequestParam String difficulty,
            @RequestParam int count,
            @RequestParam Long teacherId) throws IOException {

        try {
            Quiz quiz = quizService.createQuiz(
                file, difficulty, count, teacherId
            );

            return ResponseEntity.accepted().body(quiz);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Quiz> get(@PathVariable Long id) {

        return quizService.getQuiz(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<Quiz> list(
            @RequestParam(required = false) Long teacherId) {

        return quizService.getQuizzes(teacherId);
    }
}