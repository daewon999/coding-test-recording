package com.daewon.backend.service;

import com.daewon.backend.dto.*;
import com.daewon.backend.entity.Problem;
import com.daewon.backend.repository.ProblemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class ProblemService {
    private final ProblemRepository problemRepository;

    public ProblemService(ProblemRepository problemRepository) {
        this.problemRepository = problemRepository;
    }

    @Transactional
    public ProblemResponse createProblem(ProblemCreateRequest request) {
        String content = ProblemContent.validate(request.getContent(), false);
        Problem problem = new Problem(request.getPlatform(), request.getProblemNumber(),
                request.getTitle(), request.getUrl(), request.getTags());
        problem.setContent(content);
        return ProblemResponse.from(problemRepository.save(problem));
    }

    @Transactional(readOnly = true)
    public List<ProblemSummaryResponse> getAllProblems() {
        return problemRepository.findAll().stream().map(ProblemSummaryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProblemResponse getProblem(Long id) {
        return ProblemResponse.from(findProblem(id));
    }

    @Transactional
    public ProblemResponse updateContent(Long id, ProblemContentUpdateRequest request) {
        String content = ProblemContent.validate(request.content(), true);
        Problem problem = findProblem(id);
        problem.setContent(content);
        return ProblemResponse.from(problem);
    }

    private Problem findProblem(Long id) {
        return problemRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "문제를 찾을 수 없습니다."));
    }
}
