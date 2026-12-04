package com.daewon.backend.service;

import com.daewon.backend.dto.WorkbookRequest;
import com.daewon.backend.dto.WorkbookResponse;
import com.daewon.backend.entity.Problem;
import com.daewon.backend.entity.Workbook;
import com.daewon.backend.repository.ProblemRepository;
import com.daewon.backend.repository.WorkbookRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class WorkbookService {
    private final WorkbookRepository workbooks;
    private final ProblemRepository problems;

    public WorkbookService(WorkbookRepository workbooks, ProblemRepository problems) {
        this.workbooks = workbooks;
        this.problems = problems;
    }

    public List<WorkbookResponse> getAll() {
        return workbooks.findAllByOrderByIdDesc().stream().map(WorkbookResponse::from).toList();
    }

    public WorkbookResponse getById(Long id) {
        return WorkbookResponse.from(find(id));
    }

    @Transactional
    public WorkbookResponse create(WorkbookRequest request) {
        var selected = validateAndFindProblems(request);
        var workbook = new Workbook(request.title().strip(), description(request), selected);
        return WorkbookResponse.from(workbooks.saveAndFlush(workbook));
    }

    @Transactional
    public WorkbookResponse update(Long id, WorkbookRequest request) {
        var workbook = find(id);
        var selected = validateAndFindProblems(request);
        workbook.update(request.title().strip(), description(request), selected);
        workbooks.flush();
        return WorkbookResponse.from(workbook);
    }

    @Transactional
    public void delete(Long id) {
        workbooks.delete(find(id));
    }

    private Workbook find(Long id) {
        return workbooks.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "문제집을 찾을 수 없습니다."));
    }

    private String description(WorkbookRequest request) {
        return request.description() == null ? "" : request.description().strip();
    }

    private Set<Problem> validateAndFindProblems(WorkbookRequest request) {
        if (request == null || request.title() == null || request.title().isBlank()
                || request.title().strip().length() > 100) {
            throw badRequest("제목은 1~100자로 입력해주세요.");
        }
        if (description(request).length() > 2000) {
            throw badRequest("설명은 2000자 이내로 입력해주세요.");
        }
        var ids = request.problemIds();
        if (ids == null || ids.stream().anyMatch(id -> id == null || id <= 0)
                || new HashSet<>(ids).size() != ids.size()) {
            throw badRequest("문제 ID 목록은 필수이며 양수 ID를 중복 없이 입력해주세요.");
        }
        var selected = problems.findAllById(ids);
        if (selected.size() != ids.size()) {
            throw badRequest("존재하지 않는 문제가 포함되어 있습니다.");
        }
        return new HashSet<>(selected);
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
