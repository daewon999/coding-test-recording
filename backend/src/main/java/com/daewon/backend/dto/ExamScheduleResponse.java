package com.daewon.backend.dto;

import com.daewon.backend.entity.ExamSchedule;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;

public record ExamScheduleResponse(Long id, String title, OffsetDateTime startsAt, String memo,
        long daysUntil, boolean started, OffsetDateTime createdAt, OffsetDateTime updatedAt) {
    private static final ZoneId ZONE = ZoneId.of("Asia/Seoul");

    public static ExamScheduleResponse from(ExamSchedule exam, LocalDateTime now) {
        return new ExamScheduleResponse(exam.getId(), exam.getTitle(),
                exam.getStartsAt().atZone(ZONE).toOffsetDateTime(), exam.getMemo(),
                ChronoUnit.DAYS.between(now.toLocalDate(), exam.getStartsAt().toLocalDate()),
                !exam.getStartsAt().isAfter(now),
                exam.getCreatedAt().atZone(ZONE).toOffsetDateTime(),
                exam.getUpdatedAt().atZone(ZONE).toOffsetDateTime());
    }
}
