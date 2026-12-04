package com.revisia.attempt_service.dto;

import java.util.List;

public class AttemptDtos {
    public record AnswerInput(Long questionId, int selectedIndex) {}
    public record SubmitRequest(Long quizId, Long studentId, List<AnswerInput> answers) {}
}
