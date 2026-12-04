
package com.revisia.quiz_service.service;

import com.revisia.quiz_service.entity.Quiz;
import com.revisia.quiz_service.entity.Question;
import com.revisia.quiz_service.dto.QuestionDto;
import com.revisia.quiz_service.dto.QuizDtos.*;
import com.revisia.quiz_service.enums.QuizStatus;
import com.revisia.quiz_service.repository.QuizRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class ReviewService {

    private final QuizRepository repo;

    public ReviewService(QuizRepository repo) {
        this.repo = repo;
    }

    // Find a quiz or throw an exception
    private Quiz findQuiz(Long quizId) {

        return repo.findById(quizId)
                .orElseThrow(() ->
                    new NoSuchElementException("Quiz not found")
                );
    }

    // Check that the quiz can be edited
    private void checkDraft(Quiz quiz) {

        if (quiz.getStatus() != QuizStatus.DRAFT) {
            throw new IllegalArgumentException(
                "Only a DRAFT quiz can be edited"
            );
        }
    }

    // Update a question
    public Quiz updateQuestion(
            Long quizId,
            Long questionId,
            QuestionDto dto) {

        Quiz quiz = findQuiz(quizId);

        checkDraft(quiz);

        if (dto.options() == null
                || dto.options().size() < 2
                || dto.correctIndex() < 0
                || dto.correctIndex() >= dto.options().size()) {

            throw new IllegalArgumentException(
                "Invalid options or correct answer"
            );
        }

        Question question = quiz.getQuestions()
                .stream()
                .filter(q -> q.getId().equals(questionId))
                .findFirst()
                .orElseThrow(() ->
                    new NoSuchElementException("Question not found")
                );

        question.setText(dto.text());

        question.getOptions().clear();
        question.getOptions().addAll(dto.options());

        question.setCorrectIndex(dto.correctIndex());
        question.setExplanation(dto.explanation());

        return repo.save(quiz);
    }

    // Delete a question
    public Quiz deleteQuestion(
            Long quizId,
            Long questionId) {

        Quiz quiz = findQuiz(quizId);

        checkDraft(quiz);

        boolean removed = quiz.getQuestions()
                .removeIf(q -> q.getId().equals(questionId));

        if (!removed) {
            throw new NoSuchElementException(
                "Question not found"
            );
        }

        return repo.save(quiz);
    }

    // Publish a quiz
    public Quiz publishQuiz(Long quizId) {

        Quiz quiz = findQuiz(quizId);

        if (quiz.getStatus() != QuizStatus.DRAFT) {
            throw new IllegalArgumentException(
                "Only a DRAFT quiz can be published"
            );
        }

        if (quiz.getQuestions().isEmpty()) {
            throw new IllegalArgumentException(
                "A quiz needs at least one question"
            );
        }

        quiz.setStatus(QuizStatus.PUBLISHED);

        return repo.save(quiz);
    }

    // List published quizzes for students
    public List<QuizSummary> getPublishedQuizzes() {

        return repo.findByStatus(QuizStatus.PUBLISHED)
                .stream()
                .map(q -> new QuizSummary(
                    q.getId(),
                    q.getTitle(),
                    q.getDifficulty(),
                    q.getQuestions().size()
                ))
                .toList();
    }

    // Return a student version without correct answers
    public StudentQuiz getStudentQuiz(Long quizId) {

        Quiz quiz = findQuiz(quizId);

        if (quiz.getStatus() != QuizStatus.PUBLISHED) {
            throw new NoSuchElementException(
                "Published quiz not found"
            );
        }

        List<StudentQuestion> questions = quiz.getQuestions()
                .stream()
                .map(q -> new StudentQuestion(
                    q.getId(),
                    q.getText(),
                    q.getOptions()
                ))
                .toList();

        return new StudentQuiz(
            quiz.getId(),
            quiz.getTitle(),
            questions
        );
    }
}