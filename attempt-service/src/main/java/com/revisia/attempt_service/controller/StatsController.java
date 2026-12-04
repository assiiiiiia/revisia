
package com.revisia.attempt_service.controller;

import com.revisia.attempt_service.dto.StatsDtos.QuizStats;
import com.revisia.attempt_service.service.AttemptStatisticsService;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

@Controller
public class StatsController {

    private final AttemptStatisticsService statisticsService;

    public StatsController(
            AttemptStatisticsService statisticsService) {
        this.statisticsService = statisticsService;
    }

    // GraphQL query: quizStats
    @QueryMapping
    public QuizStats quizStats(@Argument Long quizId) {
        return statisticsService.getQuizStatistics(quizId);
    }
}
