package com.daewon.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

final class ProblemContent {
    private static final int MAX_LENGTH = 20_000;

    private ProblemContent() {}

    static String validate(String content, boolean required) {
        if (content == null) {
            if (required) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "content를 입력해주세요. 빈 문자열로 본문을 비울 수 있습니다.");
            return "";
        }
        if (content.length() > MAX_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "문제 본문은 20,000자 이내로 입력해주세요.");
        }
        // 예제의 공백, 줄바꿈과 들여쓰기를 원문 그대로 보존한다.
        return content;
    }
}
