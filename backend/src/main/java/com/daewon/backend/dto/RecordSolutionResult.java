package com.daewon.backend.dto;


import java.util.List;

public record RecordSolutionResult(
        SolutionResponse solution,
        boolean reusedProblem,
        List<ProblemSummaryResponse> candidates,
        boolean canCreateNew
) {}
