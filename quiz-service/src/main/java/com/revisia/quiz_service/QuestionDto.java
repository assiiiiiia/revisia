package com.revisia.quiz_service;

import java.util.List;

public record QuestionDto(String text, List<String> options, int correctIndex, String explanation) {}