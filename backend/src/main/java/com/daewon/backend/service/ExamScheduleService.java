package com.daewon.backend.service;

import com.daewon.backend.dto.ExamScheduleRequest;
import com.daewon.backend.dto.ExamScheduleResponse;
import com.daewon.backend.entity.ExamSchedule;
import com.daewon.backend.repository.ExamScheduleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ExamScheduleService {
    private final ExamScheduleRepository repository;

    public ExamScheduleService(ExamScheduleRepository repository) { this.repository = repository; }

    public List<ExamScheduleResponse> getAll() {
        var now = now();
        return repository.findAllByOrderByStartsAtAscIdAsc().stream()
                .map(exam -> ExamScheduleResponse.from(exam, now)).toList();
    }

    public ExamScheduleResponse getById(Long id) {
        return ExamScheduleResponse.from(find(id), now());
    }

    @Transactional
    public ExamScheduleResponse create(ExamScheduleRequest request) {
        validate(request);
        var exam = new ExamSchedule(request.title().strip(), request.startsAt(), memo(request));
        return ExamScheduleResponse.from(repository.saveAndFlush(exam), now());
    }

    @Transactional
    public ExamScheduleResponse update(Long id, ExamScheduleRequest request) {
        var exam = find(id);
        validate(request);
        exam.update(request.title().strip(), request.startsAt(), memo(request));
        repository.flush();
        return ExamScheduleResponse.from(exam, now());
    }

    @Transactional
    public void delete(Long id) { repository.delete(find(id)); }

    private ExamSchedule find(Long id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "시험 일정을 찾을 수 없습니다."));
    }

    private LocalDateTime now() { return LocalDateTime.now(ZoneId.of("Asia/Seoul")); }
    private String memo(ExamScheduleRequest request) { return request.memo() == null ? "" : request.memo().strip(); }

    private void validate(ExamScheduleRequest request) {
        if (request == null || request.title() == null || request.title().isBlank()
                || request.title().strip().length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "시험명은 1~100자로 입력해주세요.");
        }
        if (request.startsAt() == null || request.startsAt().getYear() < 1000
                || request.startsAt().getYear() > 9999) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "시험 일시를 입력해주세요. 연도는 1000~9999 범위여야 합니다.");
        }
        if (memo(request).length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "메모는 2000자 이내로 입력해주세요.");
        }
    }
}
