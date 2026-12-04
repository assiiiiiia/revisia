
package com.revisia.attempt_service.service;

import com.revisia.attempt_service.entity.AnswerResult;
import com.revisia.attempt_service.entity.Attempt;
import com.revisia.attempt_service.repository.AttemptRepository;
import com.revisia.grpc.AnswerKeyReply;
import com.revisia.grpc.AnswerKeyRequest;
import com.revisia.grpc.QuestionKey;
import com.revisia.grpc.QuizAnswersGrpc;
import io.grpc.StatusRuntimeException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Service
public class AttemptSeedService {

    private final AttemptRepository repo;
    private final QuizAnswersGrpc.QuizAnswersBlockingStub quizStub;

    public AttemptSeedService(
            AttemptRepository repo,
            QuizAnswersGrpc.QuizAnswersBlockingStub quizStub) {
        this.repo = repo;
        this.quizStub = quizStub;
    }

    // Generate demo attempts for a range of students
    public int generateAttempts(
            Long quizId,
            Long fromStudentId,
            Long toStudentId) {

        AnswerKeyReply key;

        try {
            key = quizStub.getAnswerKey(
                    AnswerKeyRequest.newBuilder()
                            .setQuizId(quizId)
                            .build()
            );
        } catch (StatusRuntimeException e) {
            throw e;
        }

        if (!key.getFound() || !key.getPublished()) {
            throw new IllegalArgumentException(
                    "Quiz not found or not published"
            );
        }

        Random rnd = new Random();

        // Each question has a chance of being answered correctly (30% to 95%)
        Map<Long, Double> ease = new HashMap<>();

        for (QuestionKey question : key.getQuestionsList()) {
            ease.put(
                    question.getQuestionId(),
                    0.30 + rnd.nextDouble() * 0.65
            );
        }

        List<Attempt> attempts = new ArrayList<>();

        for (long studentId = fromStudentId;
             studentId <= toStudentId;
             studentId++) {

            // Some students did not take the quiz
            if (rnd.nextDouble() < 0.15) {
                continue;
            }

            Attempt attempt = new Attempt();
            attempt.setQuizId(quizId);
            attempt.setStudentId(studentId);

            attempt.setCreatedAt(
                    LocalDateTime.now()
                            .minusDays(rnd.nextInt(14))
                            .minusMinutes(rnd.nextInt(600))
            );

            int correctCount = 0;

            for (QuestionKey question : key.getQuestionsList()) {

                boolean correct = rnd.nextDouble()
                        < ease.get(question.getQuestionId());

                int chosen = correct
                        ? question.getCorrectIndex()
                        : wrongIndex(rnd, question.getCorrectIndex());

                if (correct) {
                    correctCount++;
                }

                AnswerResult result = new AnswerResult();
                result.setQuestionId(question.getQuestionId());
                result.setQuestionText(question.getText());
                result.setSelectedIndex(chosen);
                result.setCorrectIndex(question.getCorrectIndex());
                result.setCorrect(correct);
                result.setExplanation(question.getExplanation());

                attempt.getAnswers().add(result);
            }

            int total = key.getQuestionsCount();

            attempt.setCorrectCount(correctCount);
            attempt.setTotal(total);

            double score = total == 0
                    ? 0
                    : Math.round(correctCount * 2000.0 / total) / 100.0;

            attempt.setScoreOn20(score);

            attempts.add(attempt);
        }

        repo.saveAll(attempts);

        return attempts.size();
    }

    // Select a random option different from the correct answer (0 to 3)
    private int wrongIndex(Random rnd, int correct) {
        int wrong = rnd.nextInt(3);
        return wrong >= correct ? wrong + 1 : wrong;
    }
}
