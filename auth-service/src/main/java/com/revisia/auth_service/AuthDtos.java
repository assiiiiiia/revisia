package com.revisia.auth_service;

public class AuthDtos {
    public record RegisterRequest(String name, String email, String password, Role role) {}
    public record LoginRequest(String email, String password) {}
    public record AuthResponse(String token, Long id, String name, Role role) {}
}