package com.revisia.ai_service.dto;


import java.util.List;

public record ExplainRequest(String question, List<String> options, int selectedIndex,
                             int correctIndex, String teacherExplanation, String language) {}