
package com.revisia.attempt_service.controller;

import com.revisia.attempt_service.service.AttemptSeedService;
import io.grpc.StatusRuntimeException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/attempts")
public class SeedController {

    private final AttemptSeedService seedService;

    public SeedController(AttemptSeedService seedService) {
        this.seedService = seedService;
    }

    // Generate demo attempts
    @PostMapping("/seed")
    public ResponseEntity<?> seed(
            @RequestParam Long quizId,
            @RequestParam Long fromStudentId,
            @RequestParam Long toStudentId) {

        try {
            int created = seedService.generateAttempts(
                    quizId,
                    fromStudentId,
                    toStudentId
            );

            return ResponseEntity.ok(
                    Map.of("created", created)
            );

        } catch (StatusRuntimeException e) {
            return ResponseEntity.status(503)
                    .body("Quiz service unavailable: " + e.getStatus());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }
}
