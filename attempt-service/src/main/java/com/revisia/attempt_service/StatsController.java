package com.revisia.attempt_service;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
public class StatsController {

    public record Bucket(String label, int count) {}

    public record MissedQuestion(Long questionId, String text, int wrong, int total, double missRate) {}

    public record QuizStats(Long quizId, int attempts, int students, double average, double best,
                            double worst, List<Bucket> distribution, List<MissedQuestion> mostMissed) {}

    private final AttemptRepository repo;

    public StatsController(AttemptRepository repo) {
        this.repo = repo;
    }

    @QueryMapping
    public QuizStats quizStats(@Argument Long quizId) {
        List<Attempt> list = repo.findByQuizId(quizId);

        int[] counts = new int[4];
        double sum = 0;
        double best = 0;
        double worst = list.isEmpty() ? 0 : 20;
        Map<Long, int[]> missed = new HashMap<>();   // questionId -> {wrong, total}
        Map<Long, String> texts = new HashMap<>();

        for (Attempt a : list) {
            double s = a.getScoreOn20();
            sum += s;
            best = Math.max(best, s);
            worst = Math.min(worst, s);
            counts[s < 5 ? 0 : s < 10 ? 1 : s < 15 ? 2 : 3]++;

            for (AnswerResult r : a.getAnswers()) {
                int[] c = missed.computeIfAbsent(r.getQuestionId(), k -> new int[2]);
                if (!r.isCorrect()) c[0]++;
                c[1]++;
                texts.put(r.getQuestionId(), r.getQuestionText());
            }
        }

        List<Bucket> distribution = List.of(
                new Bucket("0 - 5", counts[0]),
                new Bucket("5 - 10", counts[1]),
                new Bucket("10 - 15", counts[2]),
                new Bucket("15 - 20", counts[3]));

        List<MissedQuestion> mostMissed = missed.entrySet().stream()
                .map(e -> new MissedQuestion(
                        e.getKey(),
                        texts.get(e.getKey()),
                        e.getValue()[0],
                        e.getValue()[1],
                        Math.round(e.getValue()[0] * 1000.0 / e.getValue()[1]) / 10.0))
                .sorted(Comparator.comparingDouble(MissedQuestion::missRate).reversed())
                .limit(5)
                .toList();

        int students = (int) list.stream().map(Attempt::getStudentId).distinct().count();
        double average = list.isEmpty() ? 0 : Math.round(sum / list.size() * 100.0) / 100.0;

        return new QuizStats(quizId, list.size(), students, average, best, worst, distribution, mostMissed);
    }
}