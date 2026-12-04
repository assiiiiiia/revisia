
package com.revisia.auth_service.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.revisia.auth_service.dto.AuthDtos.AuthResponse;
import com.revisia.auth_service.dto.AuthDtos.LoginRequest;
import com.revisia.auth_service.dto.AuthDtos.RegisterRequest;
import com.revisia.auth_service.entity.User;
import com.revisia.auth_service.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(
            UserRepository repo,
            PasswordEncoder encoder,
            JwtService jwt) {

        this.repo = repo;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    // Register a new user
    public AuthResponse register(RegisterRequest req) {

        if (repo.findByEmail(req.email()).isPresent()) {
            throw new IllegalArgumentException("Email already used");
        }

        User user = new User();

        user.setName(req.name());
        user.setEmail(req.email());
        user.setPassword(encoder.encode(req.password()));
        user.setRole(req.role());

        repo.save(user);

        return new AuthResponse(
                jwt.generateToken(user),
                user.getId(),
                user.getName(),
                user.getRole()
        );
    }

    // Login an existing user
    public Optional<AuthResponse> login(LoginRequest req) {

        return repo.findByEmail(req.email())
                .filter(user ->
                        encoder.matches(req.password(), user.getPassword())
                )
                .map(user -> new AuthResponse(
                        jwt.generateToken(user),
                        user.getId(),
                        user.getName(),
                        user.getRole()
                ));
    }
}
