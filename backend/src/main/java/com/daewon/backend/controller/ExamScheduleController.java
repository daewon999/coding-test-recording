package com.daewon.backend.controller;

import com.daewon.backend.dto.ExamScheduleRequest;
import com.daewon.backend.dto.ExamScheduleResponse;
import com.daewon.backend.service.ExamScheduleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/exams")
public class ExamScheduleController {
    private final ExamScheduleService service;
    public ExamScheduleController(ExamScheduleService service) { this.service = service; }

    @PostMapping
    public ResponseEntity<ExamScheduleResponse> create(@RequestBody ExamScheduleRequest request) {
        var result = service.create(request);
        return ResponseEntity.created(URI.create("/api/exams/" + result.id())).body(result);
    }

    @GetMapping
    public List<ExamScheduleResponse> getAll() { return service.getAll(); }

    @GetMapping("/{id}")
    public ExamScheduleResponse getById(@PathVariable Long id) { return service.getById(id); }

    @PutMapping("/{id}")
    public ExamScheduleResponse update(@PathVariable Long id, @RequestBody ExamScheduleRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
