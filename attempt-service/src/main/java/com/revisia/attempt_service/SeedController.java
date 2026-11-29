package com.revisia.attempt_service;

import com.revisia.grpc.AnswerKeyReply;
import com.revisia.grpc.AnswerKeyRequest;
import com.revisia.grpc.QuestionKey;
import com.revisia.grpc.QuizAnswersGrpc;
import io.grpc.StatusRuntimeException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/attempts")
public class SeedController {

    private final AttemptRepository repo;
    private final QuizAnswersGrpc.QuizAnswersBlockingStub quizStub;

    public SeedController(AttemptRepository repo, QuizAnswersGrpc.QuizAnswersBlockingStub quizStub) {
        this.repo = repo;
        this.quizStub = quizStub;
    }

    @PostMapping("/seed")
    public ResponseEntity<?> seed(@RequestParam Long quizId,
                                  @RequestParam Long fromStudentId,
                                  @RequestParam Long toStudentId) {
        AnswerKeyReply key;
        try {
            key = quizStub.getAnswerKey(AnswerKeyRequest.newBuilder().setQuizId(quizId).build());
        } catch (StatusRuntimeException e) {
            return ResponseEntity.status(503).body("Quiz service unavailable: " + e.getStatus());
        }
        if (!key.getFound() || !key.getPublished()) {
            return ResponseEntity.badRequest().body("Quiz not found or not published");
        }

        Random rnd = new Random();

        // each question has its own chance of being answered correctly (30% to 95%)
        Map<Long, Double> ease = new HashMap<>();
        for (QuestionKey q : key.getQuestionsList()) {
            ease.put(q.getQuestionId(), 0.30 + rnd.nextDouble() * 0.65);
        }

        List<Attempt> attempts = new ArrayList<>();
        for (long studentId = fromStudentId; studentId <= toStudentId; studentId++) {
            if (rnd.nextDouble() < 0.15) continue;   // some students did not take the quiz

            Attempt a = new Attempt();
            a.setQuizId(quizId);
            a.setStudentId(studentId);
            a.setCreatedAt(LocalDateTime.now().minusDays(rnd.nextInt(14)).minusMinutes(rnd.nextInt(600)));

            int correctCount = 0;
            for (QuestionKey q : key.getQuestionsList()) {
                boolean ok = rnd.nextDouble() < ease.get(q.getQuestionId());
                int chosen = ok ? q.getCorrectIndex() : wrongIndex(rnd, q.getCorrectIndex());
                if (ok) correctCount++;

                AnswerResult r = new AnswerResult();
                r.setQuestionId(q.getQuestionId());
                r.setQuestionText(q.getText());
                r.setSelectedIndex(chosen);
                r.setCorrectIndex(q.getCorrectIndex());
                r.setCorrect(ok);
                r.setExplanation(q.getExplanation());
                a.getAnswers().add(r);
            }

            int total = key.getQuestionsCount();
            a.setCorrectCount(correctCount);
            a.setTotal(total);
            a.setScoreOn20(total == 0 ? 0 : Math.round(correctCount * 2000.0 / total) / 100.0);
            attempts.add(a);
        }

        repo.saveAll(attempts);
        return ResponseEntity.ok(Map.of("created", attempts.size()));
    }

    // a random option from 0..3 that is not the correct one
    private int wrongIndex(Random rnd, int correct) {
        int w = rnd.nextInt(3);
        return w >= correct ? w + 1 : w;
    }
}