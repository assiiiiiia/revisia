package com.revisia.quiz_service.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "question_text", length = 2000)
    private String text;

    @ElementCollection(fetch = FetchType.EAGER)
    @OrderColumn
    private List<String> options = new ArrayList<>();

    private int correctIndex;

    @Column(length = 2000)
    private String explanation;
}