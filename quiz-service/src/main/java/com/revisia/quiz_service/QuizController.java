package com.revisia.quiz_service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizRepository repo;
    private final GenerationService generation;

    public QuizController(QuizRepository repo, GenerationService generation) {
        this.repo = repo;
        this.generation = generation;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> upload(@RequestParam MultipartFile file,
                                    @RequestParam String difficulty,
                                    @RequestParam int count,
                                    @RequestParam Long teacherId) throws IOException {
        if (count < 5 || count > 20) {
            return ResponseEntity.badRequest().body("Number of questions must be between 5 and 20");
        }

        String text;
        try (PDDocument doc = Loader.loadPDF(file.getBytes())) {
            text = new PDFTextStripper().getText(doc);
        }
        if (text.isBlank()) {
            return ResponseEntity.badRequest().body("This PDF has no readable text");
        }

        Quiz quiz = new Quiz();
        quiz.setTitle(file.getOriginalFilename());
        quiz.setDifficulty(difficulty);
        quiz.setQuestionCount(count);
        quiz.setTeacherId(teacherId);
        quiz.setStatus(QuizStatus.GENERATING);
        repo.save(quiz);

        generation.generate(quiz.getId(), text, difficulty, count); // background, returns immediately
        return ResponseEntity.accepted().body(quiz);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Quiz> get(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<Quiz> list(@RequestParam(required = false) Long teacherId) {
        return teacherId != null ? repo.findByTeacherId(teacherId) : repo.findAll();
    }
}