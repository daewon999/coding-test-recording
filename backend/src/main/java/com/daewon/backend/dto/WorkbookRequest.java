package com.daewon.backend.dto;

import java.util.List;

// 수정 시에도 전체 문제 ID 목록을 보내 구성을 교체합니다.
public record WorkbookRequest(String title, String description, List<Long> problemIds) {}
