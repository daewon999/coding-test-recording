package com.daewon.backend.dto;

import java.util.List;

public record SolutionFeedbackResponse(
        String approach,
        Complexity complexity,
        List<String> improvements,
        List<String> edgeCases,
        List<String> limitations
) {
    public record Complexity(String time, String space, String reasoning) {}

    @com.fasterxml.jackson.annotation.JsonIgnore
    public boolean isValid() {
        return text(approach) && complexity != null
                && text(complexity.time()) && text(complexity.space())
                && text(complexity.reasoning())
                && items(improvements, 3) && items(edgeCases, 3)
                && items(limitations, 5);
    }

    private static boolean text(String value) {
        return value != null && !value.isBlank() && value.length() <= 4000;
    }

    private static boolean items(List<String> values, int maximum) {
        return values != null && values.size() <= maximum
                && values.stream().allMatch(SolutionFeedbackResponse::text);
    }
}
