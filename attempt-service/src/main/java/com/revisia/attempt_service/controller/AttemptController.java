
package com.revisia.attempt_service.controller;

import com.revisia.attempt_service.dto.AttemptDtos.SubmitRequest;
import com.revisia.attempt_service.entity.Attempt;
import com.revisia.attempt_service.service.AttemptService;
import io.grpc.StatusRuntimeException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attempts")
public class AttemptController {

    private final AttemptService attemptService;

    public AttemptController(AttemptService attemptService) {
        this.attemptService = attemptService;
    }

    // Submit an attempt
    @PostMapping
    public ResponseEntity<?> submit(@RequestBody SubmitRequest req) {

        try {
            Attempt attempt = attemptService.submit(req);
            return ResponseEntity.ok(attempt);

        } catch (StatusRuntimeException e) {
            return ResponseEntity.status(503)
                    .body("Quiz service unavailable: " + e.getStatus());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404)
                    .body(e.getMessage());
        }
    }

    // Get one attempt by ID
    @GetMapping("/{id}")
    public ResponseEntity<Attempt> get(@PathVariable Long id) {

        return attemptService.getAttempt(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Get all attempts or filter by student ID
    @GetMapping
    public List<Attempt> list(
            @RequestParam(required = false) Long studentId) {

        return attemptService.getAttempts(studentId);
    }
}
