# Gemini 풀이 피드백 API

## 실행
사용자 환경변수 GEMINI_API_KEY에 키를 저장한 후 새 터미널에서 실행한다.

```powershell
cd 'C:\Users\김대원\Desktop\coding_test_recording\backend'
$env:GEMINI_API_KEY = [Environment]::GetEnvironmentVariable('GEMINI_API_KEY', 'User')
.\gradlew.bat bootRun
```

기본 공급자는 Gemini이며 별도 프로필 없이 실행한다. 기본 모델은 gemini-3.5-flash-lite이고 GEMINI_MODEL로 변경할 수 있다. AI_FEEDBACK_ENABLED=false로 기능을 끌 수 있다. 키가 없으면 서버는 실행되지만 피드백 요청에 503을 반환한다. 실제 키는 소스코드/프론트/Git에 저장하지 않는다. application-gemini.properties는 같은 설정을 명시하는 선택적 프로필이다.

## 요청 흐름
풀이 상세 화면의 AI 도움 받기 → POST /api/solutions/{solutionId}/feedback → DB 입력 조회 → Gemini 호출 → 응답 검증 → 화면 표시.

요청 본문은 없다. 저장된 문제 본문, 풀이 코드, 언어를 전송한다. 본문이 없으면 코드만 검토한다. 페이지 진입만으로 AI를 호출하지 않는다. 다시 분석 버튼을 누르면 새 호출이 발생한다.

- 주소: https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
- Spring AI OpenAI 호환 클라이언트를 사용하지만 요청은 Google에만 보낸다.
- FeedbackAiConfiguration: Gemini 주소, 키, 모델, HTTP 및 모델 옵션.
- SolutionFeedbackInputReader: 읽기 전용 트랜잭션에서 지연 로딩된 본문까지 복사.
- SolutionFeedbackService: 조회 트랜잭션 종료 후 분석 호출.
- SolutionFeedbackClient: 프롬프트, DTO 변환, 응답 검증, 오류 처리.
- 응답: approach, complexity(time/space/reasoning), improvements, edgeCases, limitations.
- 프론트 feedbackAPI.ts: 요청과 오류 안내, SolutionFeedbackSection.tsx: 결과 표시와 로딩 상태.

## 제한
본문/코드 각각 20,000 UTF-16 단위, 언어 1~100. max_tokens=2500, reasoning_effort=minimal. 문자 수는 토큰 수와 다르다. 연결 5초/읽기 60초 제한이며 전체 요청 절대 마감 시간이 아니다.

자동 재시도·모델 자동 전환·결과 DB 저장은 하지 않는다. 프론트는 요청 중 중복 클릭을 막고, 재분석 실패 시 이전 결과를 유지한다. 페이지 종료 시 브라우저 요청을 취소하지만 공급자의 처리가 취소된다고 보장하지 않는다. 결과는 현재 화면에서만 유지되므로 새로고침하면 초기화된다.

400: 빈 코드 또는 입력 제한 위반. 404: 없는 풀이. 503: 미설정, 공급자 인증/한도/서버 오류. 504: 타임아웃. 502: 기타 외부 호출 또는 응답 형식 오류. 공급자 원문이나 비밀 키는 오류 응답에 넣지 않는다.

응답 DTO 변환 후 필드와 항목 수를 검사한다. 공급자 JSON Schema 강제 적용은 하지 않았다. 실제 코드 실행/채점 기능은 없으며 내용 정확성을 보장하지 않는다.

## 비용과 데이터
무료 등급의 모델과 할당량은 프로젝트의 실제 설정에서 확인한다. 무료 서비스의 입력·응답은 Google 제품 개선에 사용될 수 있다. 이번 작업에서 결제 설정은 변경하지 않았다.
- https://aistudio.google.com/docs/pricing
- https://aistudio.google.com/docs/terms

## 검증
기존 백엔드 테스트 8개, 프론트 빌드/린트 통과. 실제 MySQL의 풀이 5번으로 API HTTP 200 및 브라우저 버튼 → 로딩 → 한국어 결과 표시를 확인했다. 코드가 test뿐인 기록이므로 실제 알고리즘의 품질 평가까지 한 것은 아니다. 오류 UI는 구현했으나 브라우저 장애 주입 검증은 하지 않았다. 기존 Monaco 대형 번들 경고는 남아 있다.
