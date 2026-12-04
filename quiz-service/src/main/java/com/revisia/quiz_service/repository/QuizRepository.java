package com.revisia.quiz_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.revisia.quiz_service.entity.Quiz;
import com.revisia.quiz_service.enums.QuizStatus;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByTeacherId(Long teacherId);
    List<Quiz> findByStatus(QuizStatus status);
}