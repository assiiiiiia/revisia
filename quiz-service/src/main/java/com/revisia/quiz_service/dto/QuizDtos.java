package com.revisia.quiz_service.dto;

import java.util.List;

public class QuizDtos {
    public record QuizSummary(Long id, String title, String difficulty, int questionCount) {}
    public record StudentQuestion(Long id, String text, List<String> options) {}
    public record StudentQuiz(Long id, String title, List<StudentQuestion> questions) {}
}