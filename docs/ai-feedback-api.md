# Gemini 풀이 피드백 API

저장한 풀이를 Gemini로 검토하고 결과를 상세 화면에 보여준다. 코드를 실행하거나 정답을 판정하는 기능은 아니다.

## 실행
사용자 환경변수 GEMINI_API_KEY에 키를 저장한 후 새 터미널에서 실행한다.

```powershell
cd backend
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
- 측정값: metrics(inputTokens, outputTokens, totalTokens, durationMs, model). 기존 분석 필드와 함께 반환한다.
- 프론트 feedbackAPI.ts: 요청과 오류 안내, SolutionFeedbackSection.tsx: 결과 표시와 로딩 상태.

## 사용량과 응답 시간

- 모델이 생성하는 분석 DTO와 서버 측 측정 DTO를 분리했다. 한 번의 responseEntity 호출로 분석 결과와 응답 메타데이터를 함께 받으며 측정을 위한 추가 AI 호출은 없다.
- inputTokens/outputTokens/totalTokens는 Spring AI 응답 사용량에서 읽는다. 합계는 라이브러리/공급자가 반환한 값을 유지하며 화면에서 입력과 출력의 합으로 다시 계산하지 않는다.
- 사용량이 누락된 EmptyUsage 또는 음수 값은 null로 반환하고 화면에서 '정보 없음'으로 표시한다. 명시적으로 반환된 0은 0으로 표시한다. 모델명이 없으면 null이다.
- durationMs는 System.nanoTime으로 AI 호출 시작부터 응답 변환·검증까지 측정한 밀리초다. DB 조회, 브라우저와 서버 사이 전송, 화면 렌더링은 포함하지 않는다.
- 성공 시 사용량·시간·모델, 실패 시 시간·HTTP 상태를 서버 로그에 남긴다. 입력 검증 또는 미설정으로 호출 전에 거부된 요청은 측정 대상이 아니다. 실패 로그에는 공급자 오류 원문과 코드·본문·API 키를 기록하지 않는다.
- 재분석 성공 시 해당 결과와 측정값이 함께 갱신된다. 실패 시 이전 결과와 그 결과의 측정값을 유지한다. 결과와 측정값은 현재 화면에서만 유지한다.

## 입력 및 호출 제한
본문/코드 각각 20,000 UTF-16 단위, 언어 1~100. max_tokens=2500, reasoning_effort=minimal. 문자 수는 토큰 수와 다르다. 연결 5초/읽기 60초 제한이며 전체 요청 절대 마감 시간이 아니다.

각 요청은 지정한 모델을 한 번 호출한다. 자동 재시도나 다른 모델로의 전환은 없다. 프론트는 요청 중 중복 클릭을 막고, 재분석 실패 시 이전 결과를 유지한다. 페이지 종료 시 브라우저 요청을 취소하지만 공급자의 처리가 취소된다고 보장하지 않는다. 결과는 현재 화면에서만 유지되므로 새로고침하면 초기화된다.

400: 빈 코드 또는 입력 제한 위반. 404: 없는 풀이. 503: 미설정, 공급자 인증/한도/서버 오류. 504: 타임아웃. 502: 기타 외부 호출 또는 응답 형식 오류. 공급자 원문이나 비밀 키는 오류 응답에 넣지 않는다.

응답 DTO 변환 후 필드와 항목 수를 검사한다. 공급자 JSON Schema 강제 적용은 하지 않았다. 피드백은 참고용이며, 정답 여부는 문제의 테스트 케이스로 별도 확인해야 한다.

## 비용과 데이터

저장된 문제 본문과 코드가 Google로 전송된다. 사용할 프로젝트의 요금·할당량과 데이터 처리 조건은 [요금 안내](https://aistudio.google.com/docs/pricing)와 [이용 조건](https://aistudio.google.com/docs/terms)에서 확인한다.

## 확인한 동작

2026년 12월 10일 당시 MySQL의 확인용 풀이로 API의 HTTP 200 응답과 브라우저의 버튼 → 로딩 → 한국어 결과 표시를 확인했다. 기존 백엔드 테스트 8개와 프런트 빌드·린트도 통과했다. 이 기록은 연결과 화면 동작에 대한 확인이며, 알고리즘 리뷰 품질 평가는 다음 단계다.

## 앞으로 개선하고 싶은 점

여러 알고리즘 예제를 같은 기준으로 분석해 복잡도 설명과 오류 지적이 얼마나 정확한지 살펴보고 싶다. 사용량과 응답 시간도 함께 비교하려고 한다. 반복해서 보는 결과를 저장하고, 입력이 같을 때 다시 활용하는 기능도 검토하고 있다.
