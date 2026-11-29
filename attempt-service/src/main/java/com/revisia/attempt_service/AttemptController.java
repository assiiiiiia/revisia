package com.revisia.attempt_service;

import com.revisia.attempt_service.AttemptDtos.*;
import com.revisia.grpc.AnswerKeyReply;
import com.revisia.grpc.AnswerKeyRequest;
import com.revisia.grpc.QuestionKey;
import com.revisia.grpc.QuizAnswersGrpc;
import io.grpc.StatusRuntimeException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attempts")
public class AttemptController {

    private final AttemptRepository repo;
    private final QuizAnswersGrpc.QuizAnswersBlockingStub quizStub;

    public AttemptController(AttemptRepository repo, QuizAnswersGrpc.QuizAnswersBlockingStub quizStub) {
        this.repo = repo;
        this.quizStub = quizStub;
    }

    @PostMapping
    public ResponseEntity<?> submit(@RequestBody SubmitRequest req) {
        AnswerKeyReply key;
        try {
            key = quizStub.getAnswerKey(AnswerKeyRequest.newBuilder().setQuizId(req.quizId()).build());
        } catch (StatusRuntimeException e) {
            return ResponseEntity.status(503).body("Quiz service unavailable: " + e.getStatus());
        }

        if (!key.getFound() || !key.getPublished()) {
            return ResponseEntity.status(404).body("Quiz not found or not published");
        }

        Map<Long, Integer> selected = new HashMap<>();
        for (AnswerInput a : req.answers()) {
            selected.put(a.questionId(), a.selectedIndex());
        }

        Attempt attempt = new Attempt();
        attempt.setQuizId(req.quizId());
        attempt.setStudentId(req.studentId());

        int correctCount = 0;
        for (QuestionKey q : key.getQuestionsList()) {
            int chosen = selected.getOrDefault(q.getQuestionId(), -1);
            boolean ok = chosen == q.getCorrectIndex();
            if (ok) correctCount++;

            AnswerResult r = new AnswerResult();
            r.setQuestionId(q.getQuestionId());
            r.setQuestionText(q.getText());
            r.setSelectedIndex(chosen);
            r.setCorrectIndex(q.getCorrectIndex());
            r.setCorrect(ok);
            r.setExplanation(q.getExplanation());
            attempt.getAnswers().add(r);
        }

        int total = key.getQuestionsCount();
        attempt.setCorrectCount(correctCount);
        attempt.setTotal(total);
        attempt.setScoreOn20(total == 0 ? 0 : Math.round(correctCount * 2000.0 / total) / 100.0);

        return ResponseEntity.ok(repo.save(attempt));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Attempt> get(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<Attempt> list(@RequestParam(required = false) Long studentId) {
        return studentId != null ? repo.findByStudentId(studentId) : repo.findAll();
    }
}