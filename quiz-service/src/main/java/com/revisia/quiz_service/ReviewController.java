package com.revisia.quiz_service;

import com.revisia.quiz_service.QuizDtos.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
public class ReviewController {

    private final QuizRepository repo;

    public ReviewController(QuizRepository repo) {
        this.repo = repo;
    }

    // ---------- TEACHER: review ----------

    @PutMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<?> updateQuestion(@PathVariable Long quizId,
                                            @PathVariable Long questionId,
                                            @RequestBody QuestionDto dto) {
        Quiz quiz = repo.findById(quizId).orElse(null);
        if (quiz == null) return ResponseEntity.notFound().build();
        if (quiz.getStatus() != QuizStatus.DRAFT) {
            return ResponseEntity.badRequest().body("Only a DRAFT quiz can be edited");
        }
        if (dto.options() == null || dto.options().size() < 2
                || dto.correctIndex() < 0 || dto.correctIndex() >= dto.options().size()) {
            return ResponseEntity.badRequest().body("Invalid options or correct answer");
        }

        Question q = quiz.getQuestions().stream()
                .filter(x -> x.getId().equals(questionId))
                .findFirst().orElse(null);
        if (q == null) return ResponseEntity.notFound().build();

        q.setText(dto.text());
        q.getOptions().clear();
        q.getOptions().addAll(dto.options());
        q.setCorrectIndex(dto.correctIndex());
        q.setExplanation(dto.explanation());
        repo.save(quiz);
        return ResponseEntity.ok(quiz);
    }

    @DeleteMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long quizId, @PathVariable Long questionId) {
        Quiz quiz = repo.findById(quizId).orElse(null);
        if (quiz == null) return ResponseEntity.notFound().build();
        if (quiz.getStatus() != QuizStatus.DRAFT) {
            return ResponseEntity.badRequest().body("Only a DRAFT quiz can be edited");
        }
        boolean removed = quiz.getQuestions().removeIf(x -> x.getId().equals(questionId));
        if (!removed) return ResponseEntity.notFound().build();
        repo.save(quiz);
        return ResponseEntity.ok(quiz);
    }

    // ---------- TEACHER: publish ----------

    @PostMapping("/{quizId}/publish")
    public ResponseEntity<?> publish(@PathVariable Long quizId) {
        Quiz quiz = repo.findById(quizId).orElse(null);
        if (quiz == null) return ResponseEntity.notFound().build();
        if (quiz.getStatus() != QuizStatus.DRAFT) {
            return ResponseEntity.badRequest().body("Only a DRAFT quiz can be published");
        }
        if (quiz.getQuestions().isEmpty()) {
            return ResponseEntity.badRequest().body("A quiz needs at least one question");
        }
        quiz.setStatus(QuizStatus.PUBLISHED);
        repo.save(quiz);
        return ResponseEntity.ok(quiz);
    }

    // ---------- STUDENT: only published quizzes, no answers ----------

    @GetMapping("/published")
    public List<QuizSummary> published() {
        return repo.findByStatus(QuizStatus.PUBLISHED).stream()
                .map(q -> new QuizSummary(q.getId(), q.getTitle(), q.getDifficulty(), q.getQuestions().size()))
                .toList();
    }

    @GetMapping("/{quizId}/student")
    public ResponseEntity<StudentQuiz> studentView(@PathVariable Long quizId) {
        Quiz quiz = repo.findById(quizId).orElse(null);
        if (quiz == null || quiz.getStatus() != QuizStatus.PUBLISHED) {
            return ResponseEntity.notFound().build();
        }
        List<StudentQuestion> questions = quiz.getQuestions().stream()
                .map(q -> new StudentQuestion(q.getId(), q.getText(), q.getOptions()))
                .toList();
        return ResponseEntity.ok(new StudentQuiz(quiz.getId(), quiz.getTitle(), questions));
    }
}