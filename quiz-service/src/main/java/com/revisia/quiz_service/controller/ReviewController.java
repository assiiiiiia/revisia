
package com.revisia.quiz_service.controller;

import com.revisia.quiz_service.dto.QuestionDto;
import com.revisia.quiz_service.dto.QuizDtos.QuizSummary;
import com.revisia.quiz_service.dto.QuizDtos.StudentQuiz;
import com.revisia.quiz_service.service.ReviewService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/quizzes")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PutMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<?> updateQuestion(
            @PathVariable Long quizId,
            @PathVariable Long questionId,
            @RequestBody QuestionDto dto) {

        try {
            return ResponseEntity.ok(
                reviewService.updateQuestion(quizId, questionId, dto)
            );

        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<?> deleteQuestion(
            @PathVariable Long quizId,
            @PathVariable Long questionId) {

        try {
            return ResponseEntity.ok(
                reviewService.deleteQuestion(quizId, questionId)
            );

        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{quizId}/publish")
    public ResponseEntity<?> publish(@PathVariable Long quizId) {

        try {
            return ResponseEntity.ok(
                reviewService.publishQuiz(quizId)
            );

        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/published")
    public List<QuizSummary> published() {
        return reviewService.getPublishedQuizzes();
    }

    @GetMapping("/{quizId}/student")
    public ResponseEntity<StudentQuiz> studentView(
            @PathVariable Long quizId) {

        try {
            return ResponseEntity.ok(
                reviewService.getStudentQuiz(quizId)
            );

        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
    }
}