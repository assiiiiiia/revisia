package com.revisia.attempt_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class AnswerResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long questionId;

    @Column(length = 2000)
    private String questionText;

    private int selectedIndex;   // -1 = not answered
    private int correctIndex;
    private boolean correct;

    @Column(length = 2000)
    private String explanation;
}