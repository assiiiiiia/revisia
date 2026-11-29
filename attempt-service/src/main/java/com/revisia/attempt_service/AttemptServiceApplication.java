package com.revisia.attempt_service;

import com.revisia.grpc.QuizAnswersGrpc;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.grpc.client.ImportGrpcClients;

@SpringBootApplication
@ImportGrpcClients(target = "quiz", types = QuizAnswersGrpc.QuizAnswersBlockingStub.class)
public class AttemptServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AttemptServiceApplication.class, args);
    }
}