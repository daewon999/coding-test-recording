package com.daewon.backend.controller;

import com.daewon.backend.dto.SolutionCreateRequest;
import com.daewon.backend.dto.RecordSolutionRequest;
import com.daewon.backend.dto.RecordSolutionResult;
import com.daewon.backend.service.RecordSolutionService;
import com.daewon.backend.dto.SolutionResponse;
import com.daewon.backend.service.SolutionService;
import com.daewon.backend.service.SolutionFeedbackService;
import com.daewon.backend.dto.SolutionFeedbackResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.ProblemDetail;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;
import com.daewon.backend.dto.SolutionUpdateRequest;
import com.daewon.backend.dto.SolutionPageResponse;
import com.daewon.backend.dto.SolutionActivityResponse;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/solutions")
public class SolutionController {

    private final SolutionService solutionService;
    private final RecordSolutionService recordSolutionService;

    private final SolutionFeedbackService solutionFeedbackService;

    public SolutionController(SolutionService solutionService, RecordSolutionService recordSolutionService,
                              SolutionFeedbackService solutionFeedbackService) {
        this.solutionService = solutionService;
        this.recordSolutionService = recordSolutionService;
        this.solutionFeedbackService = solutionFeedbackService;
    }

    @PostMapping("/{solutionId}/feedback")
    public ResponseEntity<?> createFeedback(@PathVariable Long solutionId) {
        try {
            return ResponseEntity.ok(solutionFeedbackService.generate(solutionId));
        } catch (ResponseStatusException exception) {
            return ResponseEntity.status(exception.getStatusCode())
                    .body(ProblemDetail.forStatusAndDetail(
                            exception.getStatusCode(), exception.getReason()));
        }
    }

    @PostMapping("/record")
    public RecordSolutionResult recordSolution(
            @RequestBody RecordSolutionRequest request) {
        return recordSolutionService.record(request);
    }

    @GetMapping
    public List<SolutionResponse> getAllSolutions() {
        return solutionService.getAllSolutions();
    }

    @GetMapping("/activity")
    public SolutionActivityResponse getActivity() {
        return solutionService.getActivity();
    }

    @GetMapping("/page")
    public SolutionPageResponse getSolutionPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "") String query,
            @RequestParam(required = false) Boolean correct) {
        return solutionService.getSolutionPage(page, size, query, correct);
    }

    @GetMapping("/problem/{problemId}")
    public List<SolutionResponse> getSolutionsByProblemId(@PathVariable Long problemId) {
        return solutionService.getSolutionsByProblemId(problemId);
    }

    @GetMapping("/problem/{problemId}/recent")
    public List<SolutionResponse> getSolutionsByProblemIdOrderByIdDesc(@PathVariable Long problemId) {
        return solutionService.getSolutionsByProblemIdOrderByIdDesc(problemId);
    }

    @GetMapping("/date")
    public List<SolutionResponse> getSolutionsBySolvedDate(@RequestParam LocalDate solvedDate) {
        return solutionService.getSolutionsBySolvedDate(solvedDate);
    }

    @GetMapping("/date/recent")
    public List<SolutionResponse> getSolutionsBySolvedDateOrderByIdDesc(@RequestParam LocalDate solvedDate) {
        return solutionService.getSolutionsBySolvedDateOrderByIdDesc(solvedDate);
    }

    @GetMapping("/correct")
    public List<SolutionResponse> getSolutionsByCorrect(@RequestParam boolean correct) {
        return solutionService.getSolutionsByCorrect(correct);
    }

    @PostMapping
    public SolutionResponse createSolution(@RequestBody SolutionCreateRequest request) {
        return solutionService.createSolution(request);
    }

    // 특정 풀이 상세 조회
    @GetMapping("/{solutionId}")
    public SolutionResponse getSolutionById(@PathVariable Long solutionId) {
        return solutionService.getSolutionById(solutionId);
    }
    
    // 풀이 하나 삭제
    @DeleteMapping("/{solutionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSolution(@PathVariable("solutionId") Long solutionId) {
        solutionService.deleteSolution(solutionId);
    }

    // 특정 문제의 풀이 전부 삭제
    @DeleteMapping("/problem/{problemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSolutionsByProblemId(
            @PathVariable("problemId") Long problemId) {
        solutionService.deleteSolutionsByProblemId(problemId);
    }

    @PutMapping("/{solutionId}")
    public SolutionResponse updateSolution(
            @PathVariable("solutionId") Long solutionId,
            @RequestBody SolutionUpdateRequest request) {
        return solutionService.updateSolution(solutionId, request);
    }
}
