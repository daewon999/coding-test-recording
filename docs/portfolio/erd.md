# CTR 데이터 모델

같은 문제를 여러 번 풀어도 기록을 모아 볼 수 있도록 문제와 풀이를 나눴다. 문제집에는 다시 풀 문제를 연결하고, 시험 일정은 따로 저장한다.

2026년 12월 24일 `backend/src/main/java/com/daewon/backend/entity`의 코드를 기준으로 정리했다. 운영 DB를 직접 조회하지는 않았다. 테이블과 컬럼 이름은 기본 snake_case 규칙에 맞춰 적었다.

## ERD

![CTR 문제·풀이·문제집·시험 일정 ERD](assets/ctr-erd.svg)

[확대 가능한 SVG 원본](assets/ctr-erd.svg)

### GitHub에서 확인할 Mermaid 원본

```mermaid
erDiagram
    problem |o--o{ solution : "풀이 이력"
    workbook ||--o{ workbook_problem : "문제 구성"
    problem ||--o{ workbook_problem : "문제집에 포함"

    problem {
        BIGINT id PK
        VARCHAR platform
        VARCHAR problem_number
        VARCHAR title
        VARCHAR url
        VARCHAR tags
        TEXT content
    }
    solution {
        BIGINT id PK
        BIGINT problem_id FK "JPA 매핑상 nullable"
        VARCHAR language
        TEXT code
        TEXT memo
        INT attempt_count
        BOOLEAN correct
        DATE solved_date
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    workbook {
        BIGINT id PK
        VARCHAR title "100자, NOT NULL"
        VARCHAR description "2000자, NOT NULL"
        TIMESTAMP created_at "NOT NULL"
        TIMESTAMP updated_at "NOT NULL"
    }
    workbook_problem {
        BIGINT workbook_id FK "두 컬럼 조합 UNIQUE"
        BIGINT problem_id FK
    }
    exam_schedule {
        BIGINT id PK
        VARCHAR title "100자, NOT NULL"
        TIMESTAMP starts_at "한국 현지 시각, NOT NULL"
        VARCHAR memo "2000자, NOT NULL"
        TIMESTAMP created_at "NOT NULL"
        TIMESTAMP updated_at "NOT NULL"
    }
```

## 테이블 연결

| 관계 | 현재 구현 | 의미 |
| --- | --- | --- |
| Problem → Solution | `@ManyToOne(fetch = LAZY)`, `problem_id` | 제목·URL·문제 본문을 공유하면서 풀이마다 코드·메모·정답 여부·날짜를 남긴다. |
| Workbook ↔ Problem | `@ManyToMany`, `Set<Problem>` | 한 문제를 여러 문제집에 넣을 수 있다. 문제집의 구성과 풀이 이력은 별개다. |
| Workbook → workbook_problem | 조인 테이블, 두 FK 조합 UNIQUE | 같은 문제집 안에서 같은 문제를 중복 연결하지 않는다. 별도 Java 엔티티는 없다. |
| ExamSchedule | 독립 엔티티 | 시험명·시작 시각·메모를 저장하며 문제집이나 풀이와 FK로 연결하지 않는다. |

문제집을 삭제해도 원래 문제는 남도록 저장·삭제 cascade를 지정하지 않았다. AI 피드백과 사용량은 현재 화면에서만 보여주고 DB에는 저장하지 않는다.

## 코드와 함께 확인할 부분

- 엔티티 4개의 PK는 `Long`과 `GenerationType.IDENTITY`를 사용한다. 조인 테이블의 PK는 코드에 따로 선언하지 않아 그림에도 표시하지 않았다.
- `solution.problem_id`에는 `nullable = false`, `optional = false`가 없어 관계를 0..1로 표시했다. 저장할 때는 문제를 연결하지만 DB의 NOT NULL 제약은 추가하지 않은 상태다.
- 문자열 길이를 지정하지 않은 곳은 JPA 기본값인 255로 봤다. 문제 본문과 풀이 코드·메모에는 `TEXT`를 지정했다. 실제 DB 타입과 제약, 시간 값의 정밀도는 DDL을 따로 확인해야 한다.
- URL과 `(platform, problem_number)`에는 UNIQUE 제약이 없다. 서비스에서 중복 후보를 찾지만 DB에서 중복을 막는 구조는 아니다.
- `tags`는 문자열로 저장한다. 별도 태그 테이블은 만들지 않았다.
- 생성·수정 시각은 Java 코드에서 넣는다. Solution과 ExamSchedule은 `@PrePersist`·`@PreUpdate`, Workbook은 `@PrePersist`·`update()`를 사용한다.
- ExamSchedule은 `Asia/Seoul`을 지정했고, Solution과 Workbook은 서버 기본 시간대를 사용한다. 시간대 처리는 아직 통일하지 않았다.

## 관련 코드

- [Problem.java](../../backend/src/main/java/com/daewon/backend/entity/Problem.java)
- [Solution.java](../../backend/src/main/java/com/daewon/backend/entity/Solution.java)
- [Workbook.java](../../backend/src/main/java/com/daewon/backend/entity/Workbook.java)
- [ExamSchedule.java](../../backend/src/main/java/com/daewon/backend/entity/ExamSchedule.java)
- [WorkbookService.java](../../backend/src/main/java/com/daewon/backend/service/WorkbookService.java)
- [문제 재사용과 풀이 저장 사례](case-studies/problem-solution-recording.md)

[설계·개발 기록으로 돌아가기](README.md)
