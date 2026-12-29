# 문서 안내

프로젝트 소개와 로컬 실행 방법은 [프로젝트 README](../README.md)에 정리했습니다.

## 목적별 시작점

| 하고 싶은 일 | 먼저 읽을 문서 |
| --- | --- |
| 서비스 화면과 주요 기능 확인 | [대표 화면](portfolio/screenshots.md) |
| 로컬에서 프로젝트 실행 | [프로젝트 README의 로컬 실행](../README.md#로컬-실행) |
| 데이터 구조와 엔티티 관계 확인 | [데이터 모델·ERD](portfolio/erd.md) |
| 기능별 API 요청과 응답 확인 | 아래 기능별 API 문서 |
| 구현 과정과 설계 이유 확인 | [설계와 개발 기록](portfolio/README.md) |

## 기능별 API

| 문서 | 내용 |
| --- | --- |
| [문제집](workbooks-api.md) | 문제집 생성·수정과 문제 연결 |
| [시험 일정](exams-api.md) | 일정 관리, D-day 계산, 브라우저 알림 |
| [AI 피드백](ai-feedback-api.md) | Gemini 연결, 응답 형식, 사용량 표시 |

## 실행과 배포

- [PostgreSQL 설정](postgresql-setup.md): 로컬 DB와 Neon 연결, 테스트 설정
- [백엔드 Docker 실행](backend-docker.md): 이미지 빌드부터 Render 첫 배포까지
- [프런트엔드 실행](../frontend/README.md): 개발 명령과 Vercel 연결 설정

## 개발 과정

- [대표 화면](portfolio/screenshots.md): 대시보드와 주요 기능 화면
- [데이터 모델·ERD](portfolio/erd.md): 문제·풀이·문제집·시험 일정의 관계와 제약
- [설계와 개발 기록](portfolio/README.md): 설계와 구현 관련 문서 안내
- [날짜별 개발 기록](portfolio/development-log.md): 기능 변경과 확인 결과
- [기술 사례](portfolio/case-studies/README.md): 구현 과정에서의 선택과 이유

날짜가 붙은 검증 결과는 작업 당시의 환경을 기준으로 적었습니다.
