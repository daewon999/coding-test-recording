package com.daewon.backend.dto;

import com.daewon.backend.entity.Problem;

public record ProblemResponse(Long id, String platform, String problemNumber,
        String title, String url, String tags, String content) {
    public static ProblemResponse from(Problem problem) {
        return new ProblemResponse(problem.getId(), problem.getPlatform(), problem.getProblemNumber(),
                problem.getTitle(), problem.getUrl(), problem.getTags(), problem.getContent());
    }
}
