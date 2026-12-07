package com.daewon.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Entity
public class ExamSchedule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String title;
    // 한국 현지 시각으로 저장합니다.
    @Column(nullable = false)
    private LocalDateTime startsAt;
    @Column(nullable = false, length = 2000)
    private String memo;
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    protected ExamSchedule() {}

    public ExamSchedule(String title, LocalDateTime startsAt, String memo) {
        update(title, startsAt, memo);
    }

    public void update(String title, LocalDateTime startsAt, String memo) {
        this.title = title;
        this.startsAt = startsAt;
        this.memo = memo;
    }

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public LocalDateTime getStartsAt() { return startsAt; }
    public String getMemo() { return memo; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
