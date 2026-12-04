
package com.revisia.quiz_service.service;

import com.revisia.quiz_service.entity.Quiz;
import com.revisia.quiz_service.enums.QuizStatus;
import com.revisia.quiz_service.repository.QuizRepository;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Service
public class QuizService {

    private final QuizRepository repo;
    private final GenerationService generation;

    public QuizService(
            QuizRepository repo,
            GenerationService generation) {
        this.repo = repo;
        this.generation = generation;
    }

    // Create a quiz from an uploaded PDF
    public Quiz createQuiz(
            MultipartFile file,
            String difficulty,
            int count,
            Long teacherId) throws IOException {

        if (count < 5 || count > 20) {
            throw new IllegalArgumentException(
                "Number of questions must be between 5 and 20"
            );
        }

        String text;

        try (PDDocument doc = Loader.loadPDF(file.getBytes())) {
            text = new PDFTextStripper().getText(doc);
        }

        if (text.isBlank()) {
            throw new IllegalArgumentException(
                "This PDF has no readable text"
            );
        }

        Quiz quiz = new Quiz();

        quiz.setTitle(file.getOriginalFilename());
        quiz.setDifficulty(difficulty);
        quiz.setQuestionCount(count);
        quiz.setTeacherId(teacherId);
        quiz.setStatus(QuizStatus.GENERATING);

        repo.save(quiz);

        // Generate questions asynchronously
        generation.generate(
            quiz.getId(),
            text,
            difficulty,
            count
        );

        return quiz;
    }

    // Retrieve one quiz
    public Optional<Quiz> getQuiz(Long id) {
        return repo.findById(id);
    }

    // Retrieve all quizzes or quizzes belonging to one teacher
    public List<Quiz> getQuizzes(Long teacherId) {

        if (teacherId != null) {
            return repo.findByTeacherId(teacherId);
        }

        return repo.findAll();
    }
}