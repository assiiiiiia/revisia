
package com.revisia.auth_service.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.revisia.auth_service.dto.AuthDtos.LoginRequest;
import com.revisia.auth_service.dto.AuthDtos.RegisterRequest;
import com.revisia.auth_service.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {

        try {
            return ResponseEntity.ok(authService.register(req));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {

        return authService.login(req)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(
                    ResponseEntity.status(401)
                        .body("Wrong email or password")
                );
    }
}
