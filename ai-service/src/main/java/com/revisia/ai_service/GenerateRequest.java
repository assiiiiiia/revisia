package com.revisia.ai_service;

public record GenerateRequest(String text, String difficulty, int count) {}