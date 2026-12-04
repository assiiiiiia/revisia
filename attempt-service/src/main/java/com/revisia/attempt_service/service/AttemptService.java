
package com.revisia.attempt_service.service;

import com.revisia.attempt_service.dto.AttemptDtos.AnswerInput;
import com.revisia.attempt_service.dto.AttemptDtos.SubmitRequest;
import com.revisia.attempt_service.entity.AnswerResult;
import com.revisia.attempt_service.entity.Attempt;
import com.revisia.attempt_service.repository.AttemptRepository;
import com.revisia.grpc.AnswerKeyReply;
import com.revisia.grpc.AnswerKeyRequest;
import com.revisia.grpc.QuestionKey;
import com.revisia.grpc.QuizAnswersGrpc;
import io.grpc.StatusRuntimeException;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AttemptService {

    private final AttemptRepository repo;
    private final QuizAnswersGrpc.QuizAnswersBlockingStub quizStub;

    public AttemptService(
            AttemptRepository repo,
            QuizAnswersGrpc.QuizAnswersBlockingStub quizStub) {
        this.repo = repo;
        this.quizStub = quizStub;
    }

    // Submit an attempt and calculate the score
    public Attempt submit(SubmitRequest req) {

        AnswerKeyReply key;

        try {
            key = quizStub.getAnswerKey(
                    AnswerKeyRequest.newBuilder()
                            .setQuizId(req.quizId())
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

        Map<Long, Integer> selected = new HashMap<>();

        for (AnswerInput answer : req.answers()) {
            selected.put(answer.questionId(), answer.selectedIndex());
        }

        Attempt attempt = new Attempt();
        attempt.setQuizId(req.quizId());
        attempt.setStudentId(req.studentId());

        int correctCount = 0;

        for (QuestionKey question : key.getQuestionsList()) {

            int chosen = selected.getOrDefault(
                    question.getQuestionId(), -1
            );

            boolean correct = chosen == question.getCorrectIndex();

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

        return repo.save(attempt);
    }

    // Get one attempt
    public Optional<Attempt> getAttempt(Long id) {
        return repo.findById(id);
    }

    // Get all attempts or attempts of one student
    public List<Attempt> getAttempts(Long studentId) {
        return studentId != null
                ? repo.findByStudentId(studentId)
                : repo.findAll();
    }
}
