package com.revisia.ai_service.dto;

public record GenerateRequest(String text, String difficulty, int count) {}