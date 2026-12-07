# 시험 일정 API

개인용 시험 일정 관리 API입니다. 회원 구분, 문제집 연결 및 알림 발송은 포함하지 않습니다.

## 요청

POST /api/exams 및 PUT /api/exams/{id}는 같은 형식으로 전체 내용을 받습니다.

```json
{
  "title": "코딩 테스트",
  "startsAt": "2026-12-20T14:00:00",
  "memo": "시험 시작 10분 전 접속"
}
```

- title: 앞뒤 공백 제거 후 1~100자, 필수
- startsAt: 한국 시간(Asia/Seoul)의 날짜·시간, 필수. 오프셋 없는 ISO 현지 일시를 보냅니다. 연도 범위는 MySQL DATETIME에 맞춰 1000~9999입니다.
- memo: 최대 2000자, 생략/null은 빈 문자열. 앞뒤 공백 제거
- 지난 시험도 기록·수정할 수 있습니다.

## 경로와 응답

| 메서드 | 경로 | 성공 응답 |
| --- | --- | --- |
| POST | /api/exams | 201, 일정과 Location 헤더 |
| GET | /api/exams | 200, 시험 일시 오름차순 목록(동일 시각은 ID 순) |
| GET | /api/exams/{id} | 200, 일정 상세 |
| PUT | /api/exams/{id} | 200, 수정한 일정 |
| DELETE | /api/exams/{id} | 204, 본문 없음 |

입력 오류는 400, 없는 일정 조회·수정·삭제는 404입니다.
응답 필드: id, title, startsAt, memo, daysUntil, started, createdAt, updatedAt.
응답 시각에는 +09:00 오프셋이 포함되어 브라우저의 시간대와 무관하게 해석할 수 있습니다.

- daysUntil: 한국 날짜 기준 남은 일수. 내일은 1, 오늘은 0, 어제는 -1입니다. 24시간 단위 계산이 아닙니다.
- started: 시험 시각이 현재와 같거나 지났으면 true. 시험 종료 여부를 뜻하지 않습니다.
- D-day 값은 요청 시 계산하므로 화면을 계속 열어두는 경우 자정 이후 재조회가 필요합니다.

현재 개발 설정의 Hibernate ddl-auto=update로 앱 재시작 시 exam_schedule 테이블이 생성됩니다.
알림 예약이나 브라우저 알림 권한 요청은 아직 수행하지 않습니다.
