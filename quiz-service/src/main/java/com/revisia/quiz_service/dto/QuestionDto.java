package com.revisia.quiz_service.dto;

import java.util.List;

public record QuestionDto(String text, List<String> options, int correctIndex, String explanation) {}