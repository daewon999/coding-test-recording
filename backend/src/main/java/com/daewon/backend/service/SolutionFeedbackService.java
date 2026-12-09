package com.daewon.backend.service;

import com.daewon.backend.ai.SolutionFeedbackClient;
import com.daewon.backend.dto.SolutionFeedbackResponse;
import org.springframework.stereotype.Service;

@Service
public class SolutionFeedbackService {
    private final SolutionFeedbackInputReader inputReader;
    private final SolutionFeedbackClient feedbackClient;

    public SolutionFeedbackService(SolutionFeedbackInputReader inputReader,
                                   SolutionFeedbackClient feedbackClient) {
        this.inputReader = inputReader;
        this.feedbackClient = feedbackClient;
    }

    public SolutionFeedbackResponse generate(Long solutionId) {
        // 조회 트랜잭션을 종료한 다음 외부 API를 호출한다.
        return feedbackClient.generate(inputReader.read(solutionId));
    }
}
