package com.daewon.backend.controller;

import com.daewon.backend.dto.*;
import com.daewon.backend.service.ProblemService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/problems")
public class ProblemController {
    private final ProblemService problemService;

    public ProblemController(ProblemService problemService) {
        this.problemService = problemService;
    }

    @GetMapping
    public List<ProblemSummaryResponse> getAllProblems() {
        return problemService.getAllProblems();
    }

    @PostMapping
    public ProblemResponse createProblem(@RequestBody ProblemCreateRequest request) {
        return problemService.createProblem(request);
    }

    @GetMapping("/{problemId}")
    public ProblemResponse getProblem(@PathVariable("problemId") Long problemId) {
        return problemService.getProblem(problemId);
    }

    @PutMapping("/{problemId}/content")
    public ProblemResponse updateContent(@PathVariable("problemId") Long problemId,
            @RequestBody ProblemContentUpdateRequest request) {
        return problemService.updateContent(problemId, request);
    }
}
