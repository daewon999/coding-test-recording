package com.daewon.backend.service;

import com.daewon.backend.dto.FeedbackInput;
import com.daewon.backend.repository.SolutionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SolutionFeedbackInputReader {
    private final SolutionRepository solutionRepository;

    public SolutionFeedbackInputReader(SolutionRepository solutionRepository) {
        this.solutionRepository = solutionRepository;
    }

    @Transactional(readOnly = true)
    public FeedbackInput read(Long solutionId) {
        var solution = solutionRepository.findById(solutionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "풀이를 찾을 수 없습니다."));
        String code = solution.getCode();
        String language = solution.getLanguage();
        String content = solution.getProblem() == null ? "" : solution.getProblem().getContent();
        if (code == null || code.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "분석할 풀이 코드가 없습니다.");
        }
        // UTF-16 길이 제한이며 모델의 토큰 수와는 다르다.
        if (code.length() > 20000 || content.length() > 20000
                || language == null || language.isBlank() || language.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "본문과 코드는 각각 20,000자 이하, 언어는 1~100자로 입력해 주세요.");
        }
        return new FeedbackInput(content, code, language);
    }
}
