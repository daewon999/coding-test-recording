package com.daewon.backend.dto;

import java.util.List;

// 모델이 생성하는 분석 내용과 서버가 수집하는 측정값을 분리한다.
public record SolutionFeedbackResult(
        String approach,
        SolutionFeedbackResponse.Complexity complexity,
        List<String> improvements,
        List<String> edgeCases,
        List<String> limitations,
        FeedbackMetrics metrics
) {
    public static SolutionFeedbackResult of(SolutionFeedbackResponse feedback, FeedbackMetrics metrics) {
        return new SolutionFeedbackResult(feedback.approach(), feedback.complexity(),
                feedback.improvements(), feedback.edgeCases(), feedback.limitations(), metrics);
    }
}
