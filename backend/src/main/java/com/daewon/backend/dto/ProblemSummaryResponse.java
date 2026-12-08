package com.daewon.backend.dto;

import com.daewon.backend.entity.Problem;

public record ProblemSummaryResponse(Long id, String platform, String problemNumber,
        String title, String url, String tags) {
    public static ProblemSummaryResponse from(Problem problem) {
        return new ProblemSummaryResponse(problem.getId(), problem.getPlatform(), problem.getProblemNumber(),
                problem.getTitle(), problem.getUrl(), problem.getTags());
    }
}
