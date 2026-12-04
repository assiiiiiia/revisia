package com.revisia.attempt_service.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.revisia.attempt_service.entity.Attempt;

import java.util.List;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {
    List<Attempt> findByStudentId(Long studentId);
    List<Attempt> findByQuizId(Long quizId);
}