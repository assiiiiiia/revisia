
package com.revisia.attempt_service.dto;

import java.util.List;

public class StatsDtos {

    public record Bucket(String label, int count) {}

    public record MissedQuestion(
            Long questionId,
            String text,
            int wrong,
            int total,
            double missRate
    ) {}

    public record QuizStats(
            Long quizId,
            int attempts,
            int students,
            double average,
            double best,
            double worst,
            List<Bucket> distribution,
            List<MissedQuestion> mostMissed
    ) {}
}
