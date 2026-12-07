package com.daewon.backend.dto;

import java.time.LocalDateTime;

public record ExamScheduleRequest(String title, LocalDateTime startsAt, String memo) {}
