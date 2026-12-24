# 같은 문제에 풀이를 쌓고 저장 실패 처리하기

## 구현 이유

같은 문제를 다시 풀 때마다 문제 정보까지 새로 만들 필요는 없었다. 기존 문제에 풀이를 추가하고, 상세 화면에서 이전 기록을 함께 볼 수 있도록 했다.

문제를 구분할 때는 URL을 먼저 비교했다. 제목만 같으면 다른 문제일 수 있어 후보를 보여주고 직접 선택하게 했다. 문제 생성과 풀이 저장도 한 트랜잭션으로 묶어, 풀이 저장이 실패했을 때 새 문제만 남지 않도록 했다.

## 문제와 풀이 나누기

`Problem`에는 제목·플랫폼·URL·태그·본문을, `Solution`에는 코드·언어·메모·정답 여부·풀이 날짜를 저장한다. Solution에서 Problem을 `@ManyToOne(fetch = LAZY)`으로 연결해 한 문제에 여러 풀이를 남길 수 있다. 전체 구조는 [ERD](../erd.md)에 정리했다.

기존 문제를 다시 사용할 때는 제목이나 본문을 덮어쓰지 않는다. 이전 풀이의 코드와 메모도 그대로 둔다. 문제 본문을 바꾸려면 상세 화면에서 따로 수정한다.

## 같은 문제인지 확인하기

[`RecordSolutionService.record()`](../../../backend/src/main/java/com/daewon/backend/service/RecordSolutionService.java)에서 `/api/solutions/record` 요청을 처리한다.

| 입력 상황 | 처리 방법 |
| --- | --- |
| 정리한 URL이 기존 문제 하나와 일치 | 해당 문제에 풀이를 추가한다. 다른 문제 ID를 함께 보내면 400을 반환한다. |
| 같은 URL의 문제가 여러 개 있음 | 후보를 보여주고 선택하게 한다. 기존 문제를 합치거나 새로 만들지는 않는다. |
| URL은 일치하지 않고 제목만 같음 | 기존 문제를 선택하거나 별도 문제로 만들 수 있다. |
| 후보와 선택한 ID가 없음 | 새 문제를 만들고 풀이를 저장한다. |
| 선택한 ID가 현재 후보에 없음 | 문제를 다시 확인하도록 저장을 거부한다. |

후보를 보여줄 때는 `solution = null`을 반환하고 아직 저장하지 않는다. 선택한 뒤 다시 요청하면 후보를 한 번 더 확인한다. 문제 번호만 같다고 같은 문제로 처리하지는 않는다.

### URL 비교

[`ProblemUrl`](../../../backend/src/main/java/com/daewon/backend/service/ProblemUrl.java)에서 HTTP/HTTPS 주소인지 확인하고, 앞뒤 공백과 스킴·호스트의 대소문자, 기본 포트를 정리한다. 추적용 쿼리인 `utm_*`, `fbclid`, `gclid`도 제거한다.

예를 들어 `https://EXAMPLE.com:443/task?id=1&utm_source=test`와 `https://example.com/task?id=1`은 같은 주소로 비교한다. 다만 문제를 구분하는 값까지 지우면 안 되므로 경로와 일반 쿼리, fragment는 유지한다. `?id=1`과 `?id=2`, `#/task/1`과 `#/task/2`는 서로 다른 주소로 남긴다.

## 저장 실패 처리

`record()`에 `@Transactional`을 붙였다. 연결할 문제를 정한 뒤 `solutions.saveAndFlush()`로 풀이를 저장한다. 새 문제를 만든 후 풀이 저장에서 런타임 예외가 발생하면 새 문제도 함께 롤백된다.

```mermaid
flowchart TD
    A[입력 확인과 URL 정리] --> B[URL 우선, 없으면 제목으로 후보 검색]
    B --> C{연결할 문제를 정했는가?}
    C -->|선택 필요| D[후보 반환 · 저장 보류]
    C -->|기존 문제| E[기존 Problem 사용]
    C -->|새 문제| F[Problem 저장]
    E --> G[Solution 저장 및 flush]
    F --> G
    G -->|성공| H[트랜잭션 커밋]
    G -->|런타임 예외| I[트랜잭션 롤백]
```

## 확인한 결과

2026년 12월 24일 로컬 H2에서 [`RecordSolutionServiceTest`](../../../backend/src/test/java/com/daewon/backend/service/RecordSolutionServiceTest.java) 7개를 통과했다. 이번 확인에 PostgreSQL은 사용하지 않았다.

- 같은 URL로 다시 저장하면 문제는 1개, 풀이는 2개가 된다. 기존 제목과 풀이 코드는 유지된다.
- 제목만 같으면 저장을 보류하고, 이후 기존 문제 선택과 별도 문제 생성이 모두 가능하다.
- 문제 번호만 같은 문제는 자동으로 합치지 않는다.
- 문제를 구분하는 쿼리와 hash 경로는 다르게 비교한다.
- 같은 URL이 여러 개 있으면 선택을 받고, 기존 문제 수는 유지한다.
- 빈 제목, 허용하지 않는 URL, 후보에 없는 ID로는 저장하지 않는다.
- 풀이 저장이 실패하도록 했을 때 새 문제와 풀이가 모두 남지 않는다.

`backend` 폴더에서 실행한다.

```powershell
.\gradlew.bat test --tests com.daewon.backend.service.RecordSolutionServiceTest
```

## 앞으로 개선하고 싶은 점

현재는 `problems.findAll()`로 전체 문제를 읽고 비교한다. 데이터가 늘면 정리한 URL과 검색용 제목을 저장하고, 인덱스로 조회하도록 바꾸고 싶다. 아직 데이터 수에 따른 성능은 측정하지 않았다.

동시에 같은 문제를 처음 등록하는 경우에는 중복이 생길 수 있다. 트랜잭션으로 저장 실패는 처리했지만, URL의 UNIQUE 제약이나 동시 요청 처리는 추가하지 않았기 때문이다. 기존 중복 데이터를 어떻게 정리할지 정한 뒤 제약을 검토할 생각이다.

URL 비교에도 남은 부분이 있다. 쿼리 순서나 HTTP/HTTPS, 경로 끝 슬래시가 다르면 같은 문제라도 다른 주소로 볼 수 있다. 제목 후보는 플랫폼으로 나누지 않아 다른 사이트의 문제도 함께 나올 수 있다.

[기술 사례 목록](README.md)
