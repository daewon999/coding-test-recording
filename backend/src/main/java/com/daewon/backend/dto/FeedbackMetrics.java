package com.daewon.backend.dto;

public record FeedbackMetrics(
        Integer inputTokens,
        Integer outputTokens,
        Integer totalTokens,
        long durationMs,
        String model
) {}
