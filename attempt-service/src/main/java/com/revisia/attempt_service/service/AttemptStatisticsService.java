
package com.revisia.attempt_service.service;

import com.revisia.attempt_service.dto.StatsDtos.Bucket;
import com.revisia.attempt_service.dto.StatsDtos.MissedQuestion;
import com.revisia.attempt_service.dto.StatsDtos.QuizStats;
import com.revisia.attempt_service.entity.AnswerResult;
import com.revisia.attempt_service.entity.Attempt;
import com.revisia.attempt_service.repository.AttemptRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AttemptStatisticsService {

    private final AttemptRepository repo;

    public AttemptStatisticsService(AttemptRepository repo) {
        this.repo = repo;
    }

    // Calculate statistics for one quiz
    public QuizStats getQuizStatistics(Long quizId) {

        List<Attempt> attempts = repo.findByQuizId(quizId);

        int[] counts = new int[4];

        double sum = 0;
        double best = 0;
        double worst = attempts.isEmpty() ? 0 : 20;

        // questionId -> {wrong answers, total answers}
        Map<Long, int[]> missed = new HashMap<>();

        Map<Long, String> texts = new HashMap<>();

        for (Attempt attempt : attempts) {

            double score = attempt.getScoreOn20();

            sum += score;
            best = Math.max(best, score);
            worst = Math.min(worst, score);

            // Group scores into four intervals
            counts[
                    score < 5 ? 0 :
                    score < 10 ? 1 :
                    score < 15 ? 2 : 3
            ]++;

            for (AnswerResult result : attempt.getAnswers()) {

                int[] values = missed.computeIfAbsent(
                        result.getQuestionId(),
                        key -> new int[2]
                );

                if (!result.isCorrect()) {
                    values[0]++;
                }

                values[1]++;

                texts.put(
                        result.getQuestionId(),
                        result.getQuestionText()
                );
            }
        }

        // Score distribution
        List<Bucket> distribution = List.of(
                new Bucket("0 - 5", counts[0]),
                new Bucket("5 - 10", counts[1]),
                new Bucket("10 - 15", counts[2]),
                new Bucket("15 - 20", counts[3])
        );

        // Five questions with the highest miss rate
        List<MissedQuestion> mostMissed = missed.entrySet()
                .stream()
                .map(entry -> new MissedQuestion(
                        entry.getKey(),
                        texts.get(entry.getKey()),
                        entry.getValue()[0],
                        entry.getValue()[1],
                        Math.round(
                                entry.getValue()[0] * 1000.0
                                        / entry.getValue()[1]
                        ) / 10.0
                ))
                .sorted(
                        Comparator.comparingDouble(
                                MissedQuestion::missRate
                        ).reversed()
                )
                .limit(5)
                .toList();

        // Count distinct students
        int students = (int) attempts.stream()
                .map(Attempt::getStudentId)
                .distinct()
                .count();

        // Calculate average score
        double average = attempts.isEmpty()
                ? 0
                : Math.round(sum / attempts.size() * 100.0) / 100.0;

        return new QuizStats(
                quizId,
                attempts.size(),
                students,
                average,
                best,
                worst,
                distribution,
                mostMissed
        );
    }
}
