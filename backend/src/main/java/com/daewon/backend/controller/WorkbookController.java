package com.daewon.backend.controller;

import com.daewon.backend.dto.WorkbookRequest;
import com.daewon.backend.dto.WorkbookResponse;
import com.daewon.backend.service.WorkbookService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/workbooks")
public class WorkbookController {
    private final WorkbookService service;

    public WorkbookController(WorkbookService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<WorkbookResponse> create(@RequestBody WorkbookRequest request) {
        var result = service.create(request);
        return ResponseEntity.created(URI.create("/api/workbooks/" + result.id())).body(result);
    }

    @GetMapping
    public List<WorkbookResponse> getAll() { return service.getAll(); }

    @GetMapping("/{id}")
    public WorkbookResponse getById(@PathVariable Long id) { return service.getById(id); }

    @PutMapping("/{id}")
    public WorkbookResponse update(@PathVariable Long id, @RequestBody WorkbookRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
