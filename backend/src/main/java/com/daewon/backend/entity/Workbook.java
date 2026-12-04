package com.daewon.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
public class Workbook {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    // 원본 문제의 저장/삭제는 전파하지 않습니다.
    @ManyToMany
    @JoinTable(name = "workbook_problem",
            joinColumns = @JoinColumn(name = "workbook_id"),
            inverseJoinColumns = @JoinColumn(name = "problem_id"),
            uniqueConstraints = @UniqueConstraint(columnNames = {"workbook_id", "problem_id"}))
    private Set<Problem> problems = new HashSet<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    protected Workbook() {}

    public Workbook(String title, String description, Set<Problem> problems) {
        update(title, description, problems);
    }

    public void update(String title, String description, Set<Problem> problems) {
        this.title = title;
        this.description = description;
        this.problems.clear();
        this.problems.addAll(problems);
        this.updatedAt = LocalDateTime.now();
    }

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Set<Problem> getProblems() { return java.util.Collections.unmodifiableSet(problems); }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
