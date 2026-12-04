package com.daewon.backend.dto;

import com.daewon.backend.entity.Problem;
import com.daewon.backend.entity.Workbook;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

public record WorkbookResponse(Long id, String title, String description,
        int problemCount, List<ProblemItem> problems, LocalDateTime createdAt, LocalDateTime updatedAt) {
    public static WorkbookResponse from(Workbook workbook) {
        var items = workbook.getProblems().stream()
                .sorted(Comparator.comparing(Problem::getId))
                .map(p -> new ProblemItem(p.getId(), p.getPlatform(), p.getProblemNumber(),
                        p.getTitle(), p.getUrl(), p.getTags()))
                .toList();
        return new WorkbookResponse(workbook.getId(), workbook.getTitle(), workbook.getDescription(),
                items.size(), items, workbook.getCreatedAt(), workbook.getUpdatedAt());
    }

    public record ProblemItem(Long id, String platform, String problemNumber,
            String title, String url, String tags) {}
}
