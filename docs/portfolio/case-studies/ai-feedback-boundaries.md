# AI 피드백 호출과 오류 처리

## 구현 이유

저장한 풀이를 다시 볼 때 접근 방식이나 놓친 조건을 확인할 수 있도록 Gemini 피드백을 붙였다. 문제 본문·코드·언어를 보내고 분석을 받는다. 코드를 실행하거나 정답을 채점하는 기능은 아니다.

AI 응답은 오래 걸리거나 실패할 수 있어 DB 조회와 외부 호출을 나눴다. API 키가 없어도 기록 기능은 사용할 수 있게 하고, 상세 화면에서 버튼을 눌렀을 때만 분석을 요청한다.

## DB 조회와 AI 호출 나누기

[`SolutionFeedbackInputReader`](../../../backend/src/main/java/com/daewon/backend/service/SolutionFeedbackInputReader.java)에서 읽기 전용 트랜잭션으로 풀이를 조회한다. 지연 로딩된 문제 본문까지 읽어 `FeedbackInput`에 복사한다.

별도 Spring 빈인 [`SolutionFeedbackService`](../../../backend/src/main/java/com/daewon/backend/service/SolutionFeedbackService.java)는 조회 메서드가 끝난 뒤 AI를 호출한다. 현재 요청 흐름에서는 외부 응답을 기다리는 동안 조회 트랜잭션을 유지하지 않는다. 실제 커넥션 사용 시간이나 처리량은 아직 측정하지 않았다.

```mermaid
sequenceDiagram
    participant UI as 풀이 상세 화면
    participant S as SolutionFeedbackService
    participant R as SolutionFeedbackInputReader
    participant DB as DB
    participant C as SolutionFeedbackClient
    participant AI as Gemini
    UI->>S: POST /api/solutions/{id}/feedback
    S->>R: read(id)
    R->>DB: 읽기 전용 트랜잭션에서 조회
    DB-->>R: 풀이와 문제 본문
    R-->>S: FeedbackInput · 조회 트랜잭션 종료
    S->>C: generate(input)
    C->>AI: 분석 요청 1회
    AI-->>C: 분석 결과와 사용량
    C->>C: 응답 변환·검증
    C-->>S: 결과 또는 오류
    S-->>UI: HTTP 응답
```

## 호출 제한과 오류 처리

AI 사용을 끄거나 키·모델 설정이 비어 있으면 클라이언트를 만들지 않는다. 이때 피드백 요청에는 503을 반환한다.

[`FeedbackAiConfiguration`](../../../backend/src/main/java/com/daewon/backend/ai/FeedbackAiConfiguration.java)에 연결·읽기 시간과 재시도 설정을 모았다. [`SolutionFeedbackClient`](../../../backend/src/main/java/com/daewon/backend/ai/SolutionFeedbackClient.java)는 외부 오류를 화면에서 처리할 수 있는 HTTP 상태로 바꾼다.

| 항목 | 처리 |
| --- | --- |
| 입력 길이 | 본문·코드 각각 20,000 UTF-16 단위 이하, 언어 1~100. 빈 코드는 받지 않는다. |
| 대기 시간 | 연결 5초, 읽기 60초. 전체 요청 시간을 이 안으로 보장하는 설정은 아니다. |
| 재시도 | 자동 재시도나 다른 모델로의 전환은 하지 않는다. |
| 400 / 404 | 입력 오류 / 없는 풀이 |
| 503 | 설정 누락 또는 공급자 401·403·429·5xx 오류 |
| 504 | 원인 예외에서 소켓·HTTP 타임아웃이 확인된 경우 |
| 502 | 그 밖의 호출 오류나 잘못된 응답 형식 |

공급자 오류 원문은 사용자에게 보내지 않는다. 이 클라이언트의 실패 로그에도 경과 시간과 HTTP 상태만 남긴다.

## 응답과 사용량 확인

분석 결과는 접근 방식, 복잡도, 개선점, 경계 사례, 판단 한계로 나눴다. DTO로 변환한 뒤 [`SolutionFeedbackResponse.isValid()`](../../../backend/src/main/java/com/daewon/backend/dto/SolutionFeedbackResponse.java)에서 필수 텍스트와 항목 수를 확인한다. 응답 형식을 확인하는 과정이고, 분석이 맞는지는 별도로 살펴봐야 한다.

사용량은 모델이 작성한 JSON에서 가져오지 않는다. 한 번의 `responseEntity()` 호출로 받은 Spring AI 응답 메타데이터에서 토큰 수와 모델명을 읽는다. 값이 없거나 음수면 `null`, 명시적인 0이면 0으로 둔다. 합계도 직접 더하지 않고 공급자가 반환한 값을 사용한다.

응답 시간은 `System.nanoTime()`으로 AI 호출부터 변환·검증까지 측정한다. DB 조회와 브라우저 전송·화면 표시 시간은 제외하므로 사용자가 기다린 전체 시간과는 차이가 있다.

## 화면에서 처리한 부분

[`SolutionFeedbackSection`](../../../frontend/src/components/solution/SolutionFeedbackSection.tsx)에서 요청 중에는 버튼을 비활성화한다. 진행 중인 요청도 따로 확인해 중복 클릭으로 다시 호출되지 않도록 했다.

재분석에 실패하면 이전 결과와 사용량을 남긴다. 페이지를 떠나면 `AbortController`로 브라우저 요청을 취소한다. 다만 이미 시작된 공급자의 처리까지 취소되는지는 보장하지 않는다.

프롬프트와 화면에는 실행·채점 결과가 아니라는 점을 적었다. 본문과 코드 안의 지시문은 따르지 않도록 프롬프트에 넣었지만, 이것만으로 모든 입력을 안전하게 처리할 수 있는 것은 아니다.

## 확인한 결과

2026년 12월 24일 [`SolutionFeedbackClientTest`](../../../backend/src/test/java/com/daewon/backend/ai/SolutionFeedbackClientTest.java) 5개를 통과했다. `ChatModel`을 mock으로 바꿔 테스트했으며 실제 Gemini는 호출하지 않았다.

- 생성된 JSON에 측정값이 있어도 응답 메타데이터를 사용하고, 모델은 한 번만 호출한다.
- 사용량과 모델명이 없으면 `null`로 처리한다.
- 명시적인 사용량 0은 그대로 유지한다.
- 분석 형식이 잘못되면 502를 반환하고 다시 호출하지 않는다.
- 공급자 예외의 원문은 오류 응답에 넣지 않는다.

`backend` 폴더에서 실행한다.

```powershell
.\gradlew.bat test --tests com.daewon.backend.ai.SolutionFeedbackClientTest
```

이번 테스트에서는 위 5개 동작을 확인했다. 나머지 설명은 코드를 기준으로 정리했으며, 실제 타임아웃과 모든 HTTP 오류, 트랜잭션 종료 시점, 브라우저 동작까지 함께 테스트한 것은 아니다. 이전에 실제 Gemini를 연결한 기록은 [API 문서](../../ai-feedback-api.md)에 남겼다.

## 앞으로 개선하고 싶은 점

결과는 현재 화면에만 남는다. 새로고침 후에도 볼 수 있도록 저장하고, 같은 입력이면 이전 분석을 다시 사용하는 방법을 검토하고 싶다. 여러 탭이나 사용자가 동시에 요청하는 경우의 서버 측 호출 제한도 아직 없다.

응답은 공급자 JSON Schema로 강제하지 않고 변환 후 확인한다. 503·504 처리와 조회 트랜잭션이 끝나는 시점도 자동 테스트로 보강할 예정이다.

분석 품질은 여러 알고리즘 예제로 따로 확인하려고 한다. 현재 테스트는 호출과 응답 처리를 확인한 것이어서, 복잡도 설명이나 오류 지적이 얼마나 정확한지는 추가로 살펴봐야 한다.

[기술 사례 목록](README.md)
