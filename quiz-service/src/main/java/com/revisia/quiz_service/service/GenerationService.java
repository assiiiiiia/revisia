package com.revisia.quiz_service.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.revisia.quiz_service.client.AiClient;
import com.revisia.quiz_service.dto.QuestionDto;
import com.revisia.quiz_service.entity.Question;
import com.revisia.quiz_service.entity.Quiz;
import com.revisia.quiz_service.enums.QuizStatus;
import com.revisia.quiz_service.repository.QuizRepository;

import java.util.ArrayList;

@Service
public class GenerationService {

    private final QuizRepository repo;
    private final AiClient ai;

    public GenerationService(QuizRepository repo, AiClient ai) {
        this.repo = repo;
        this.ai = ai;
    }

    @Async
    public void generate(Long quizId, String text, String difficulty, int count) {
        Quiz quiz = repo.findById(quizId).orElseThrow();
        try {
            for (QuestionDto d : ai.generate(text, difficulty, count)) {
                Question q = new Question();
                q.setText(d.text());
                q.setOptions(new ArrayList<>(d.options()));
                q.setCorrectIndex(d.correctIndex());
                q.setExplanation(d.explanation());
                quiz.getQuestions().add(q);
            }
            quiz.setStatus(QuizStatus.DRAFT);
        } catch (Exception e) {
            System.err.println("AI generation failed: " + e.getMessage());
            quiz.setStatus(QuizStatus.FAILED);
        }
        repo.save(quiz);
    }
}