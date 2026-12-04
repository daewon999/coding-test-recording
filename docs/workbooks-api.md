# 내 문제집 API

기존 개인용 풀이 기록 서비스에 맞춘 API로, 회원별 소유권 구분은 아직 없습니다.

## 저장 구조

- `workbook`: 제목(최대 100자), 설명(최대 2000자), 생성·수정 시각
- `workbook_problem`: 문제집과 기존 문제의 다대다 연결. 같은 문제집 내 문제 중복은 DB에서도 제한합니다.
- 문제집 삭제는 연결만 제거하며 기존 문제와 풀이 기록은 유지합니다.
- 현재 개발 설정의 `spring.jpa.hibernate.ddl-auto=update`에 따라 앱 시작 시 테이블이 추가됩니다. 운영 환경에서 스키마 자동 변경을 끈 경우 별도 스키마 반영이 필요합니다.

## 요청

생성과 수정에 같은 JSON 구조를 사용합니다.

```json
{
  "title": "다시 풀어볼 DP 문제",
  "description": "점화식을 직접 세우며 복습하기",
  "problemIds": [1, 3]
}
```

제목은 필수이며 앞뒤 공백을 제거합니다. 설명 생략 또는 null은 빈 문자열로 저장합니다.
`problemIds`는 필수이고 빈 배열은 허용합니다. 중복, null, 양수가 아닌 ID 및 없는 문제는 400으로 거절합니다.
수정은 제목·설명·문제 목록 전체 교체입니다. 문제 순서 지정은 지원하지 않으며 조회 시 문제 ID 오름차순으로 반환합니다.

| 메서드 | 경로 | 응답 |
| --- | --- | --- |
| POST | `/api/workbooks` | 201, 문제집 정보와 상세 경로 Location 헤더 |
| GET | `/api/workbooks` | 200, 문제집 ID 내림차순 목록 |
| GET | `/api/workbooks/{id}` | 200, 문제집 상세 |
| PUT | `/api/workbooks/{id}` | 200, 수정된 문제집 |
| DELETE | `/api/workbooks/{id}` | 204, 본문 없음 |

없는 문제집 조회·수정·삭제는 404입니다. 유효하지 않은 요청은 400이며 기존 데이터는 변경하지 않습니다.
응답에는 `id`, `title`, `description`, `problemCount`, `problems`, `createdAt`, `updatedAt`이 포함됩니다.
`problems` 항목은 `id`, `platform`, `problemNumber`, `title`, `url`, `tags`를 제공합니다.
목록은 현재 전체 반환 방식입니다.

## 검증

`backend`에서 `./gradlew.bat test` 실행. H2 테스트 DB를 사용합니다.
`WorkbookServiceTest`는 저장 후 재조회, 구성 교체 및 비우기, 공유 문제 보존,
풀이 보존, 입력 검증, 실패 시 기존 내용 유지, HTTP 상태와 JSON 응답을 검증합니다.
