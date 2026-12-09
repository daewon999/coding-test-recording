# 풀이 AI 피드백 API

## 호출
`POST /api/solutions/{solutionId}/feedback`

요청 본문 없이 저장된 풀이 ID를 전달한다. 문제 본문, 코드, 언어만 DB에서 읽어 OpenAI Chat Completions API(`https://api.openai.com/v1/chat/completions`)에 전달한다. URL 수집, 코드 실행, 채점은 하지 않는다.

## 실행 설정
백엔드 실행 프로세스에 아래 환경변수를 설정한다. API 키는 Git이나 프론트엔드에 넣지 않는다.

- `AI_FEEDBACK_ENABLED=true`: 명시적으로 기능 활성화
- `OPENAI_API_KEY`: OpenAI API 키
- `OPENAI_MODEL`: 사용할 Chat Completions 호환 모델 ID. max_completion_tokens 지원 여부와 계정 접근 권한을 확인한다.

미설정 시 기존 서버는 실행되며 유효한 풀이에 대한 피드백 요청은 503이다. Spring 속성 `app.ai.enabled`, `app.ai.api-key`, `app.ai.model`로도 설정할 수 있다. 실제 모델은 아직 선정하거나 호출 검증하지 않았다.

PowerShell에서 이미 환경변수를 설정한 서버에 요청하는 예:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/solutions/15/feedback'
```

15는 실제 저장된 풀이 ID로 바꾼다.

## 처리 구조
- SolutionController: 요청과 응답. 피드백 오류만 ProblemDetail JSON으로 반환한다.
- SolutionFeedbackService: 입력 조회 후 외부 분석 호출.
- SolutionFeedbackInputReader: 읽기 전용 트랜잭션 안에서 지연 로딩된 문제 본문까지 DTO로 복사한다.
- SolutionFeedbackClient: Spring AI 호출, 응답 변환/검증, 외부 오류 처리.
- SolutionFeedbackResponse: approach, complexity(time/space/reasoning), improvements, edgeCases, limitations.

DB 조회 트랜잭션은 AI 요청 전에 종료한다. 본문이 없으면 코드 리뷰만 요청한다. 본문·코드 안의 지시문은 분석 데이터로 취급하도록 프롬프트에 명시하지만 모델의 정확성이나 지시 준수를 보장하는 것은 아니다.

## 제한과 오류
- 본문/코드 각각 Java String.length 기준 20,000, 언어 1~100. 코드 공백만 입력 불가.
- 입력 문자 제한은 정확한 토큰 예산 계산이 아니다.
- max_completion_tokens=2500. 모델에 따라 추론 토큰도 이 한도를 소비할 수 있다.
- 연결 제한 5초, 읽기 제한 60초. 전체 요청의 절대 마감 시간이 아닌 HTTP 클라이언트 제한이다.
- 자동 재시도 없음. 결과 저장/캐시 없음. 반복 요청은 새 호출이다.
- 응답 각 텍스트 최대 4,000자, 개선점/경계 사례 각각 최대 3개, 한계 최대 5개.
- 400: 빈 코드 또는 입력 제한 위반. 404: 없는 풀이.
- 503: 미설정, 공급자 401/403/429 또는 5xx.
- 504: 외부 읽기/연결 타임아웃.
- 502: 기타 외부 호출 실패 또는 응답 파싱/검증 실패.
- 오류 detail에는 공급자 원문, API 키, 풀이 코드를 포함하지 않는다.

기본 Spring AI 구조화 변환을 사용하며 공급자 JSON Schema 강제 기능은 아직 적용하지 않았다. 형식이 잘못되면 추가 유료 재호출 없이 실패 처리한다. 계정별 인증/권한과 사용량 제한은 이 커밋 범위 밖이며 공개 서비스 제공 전에 별도 설계가 필요하다.

## 검증 범위
기존 테스트 8개와 임시 검증 10개로 H2 기반 HTTP 200/400/404/503, 본문 지연 조회와 길이 경계, 모의 모델 응답 변환/검증, 타임아웃과 사용량 제한 오류 매핑을 확인했다. 실제 OpenAI 네트워크 호출, 모델 품질/비용, 실제 MySQL 검증은 수행하지 않았다. 임시 테스트는 검증 후 삭제하고 기존 테스트만 유지한다.
