# GitHub Actions로 빌드와 테스트 자동화

## 문제와 선택 이유

로컬에서 빌드와 테스트를 수동으로 실행하면 검증을 빠뜨릴 수 있다. main으로 보내는 PR과 main 변경을 같은 명령으로 검증하기 위해 GitHub Actions를 선택했다. 별도 CI 서버를 관리하지 않고 저장소에서 설정과 실행 기록을 함께 관리할 수 있다. 공개 저장소의 표준 GitHub 실행 환경은 무료이며 비공개 저장소에는 계정별 무료 한도가 적용된다.

## 구현

설정: [ci.yml](../../../.github/workflows/ci.yml)

- `pull_request`: main 대상 PR 생성·업데이트 시 실행한다.
- `push`: main 반영 후 다시 검증한다.
- `workflow_dispatch`: GitHub Actions 화면에서 수동 실행할 수 있다.
- frontend/backend를 독립된 job으로 나누어 병렬 실행하고 실패 위치를 구분한다.
- frontend: Node 22.18.0에서 `npm ci`, `npm run lint`, `npm run build`를 실행한다. build에는 TypeScript 검사와 Vite 빌드가 포함된다.
- backend: Temurin Java 17에서 저장소의 Gradle Wrapper로 `test bootJar`를 실행한다. Linux 실행 권한 차이를 피하도록 `bash ./gradlew`를 사용한다.
- 테스트 DB는 기존 H2 설정을 사용한다. `AI_FEEDBACK_ENABLED=false`로 실제 AI 호출을 비활성화한다. AI 클라이언트 단위 테스트는 mock을 사용한다.
- npm/Gradle 의존성을 캐시하고 동일 브랜치의 이전 실행을 취소한다. 각 job의 제한 시간은 15분이다.
- CI 토큰은 저장소 읽기 권한만 부여한다.

## 로컬 재현

frontend 디렉터리:

```sh
npm ci
npm run lint
npm run build
```

backend 디렉터리, Windows PowerShell:

```powershell
$env:AI_FEEDBACK_ENABLED='false'
.\gradlew.bat --no-daemon clean test bootJar
```

## GitHub 적용과 완료 기준

2026-12-14 로컬 검증 결과:

- Node 22.18.0에서 `npm ci`, lint, TypeScript 검사 및 Vite 빌드 통과.
- Java 17에서 `clean test bootJar` 통과. 테스트 13개, 실패·오류·건너뜀 0개.
- 13개에는 작업 시작 전부터 미추적 상태였던 `SolutionFeedbackClientTest`의 5개가 포함된다. 이 파일은 이번 CI 작업에서 수정하지 않았으며 원격에서 동일한 테스트 수를 얻으려면 함께 커밋되어 있어야 한다.
- npm 설치 결과 취약점 경고 22개(보통 11, 높음 10, 심각 1)가 보고됐다. 상세 영향 분석과 의존성 업데이트는 별도 과제이며 이번 CI는 보안 감사 통과를 의미하지 않는다.
- Vite의 500 kB 초과 청크 경고가 있다. 빌드는 성공했고 번들 최적화는 별도 과제다.
- GitHub Actions의 Linux 환경 실행과 브랜치 보호 설정은 아직 확인하지 않았다.

1. CI 설정을 커밋하고 원격 저장소에 반영한다.
2. Actions의 CI 실행에서 `Frontend lint and build`, `Backend test and build` 성공을 확인한다.
3. 저장소 설정의 main 브랜치 보호 또는 ruleset에서 PR 병합과 위 두 상태 검사를 필수로 지정한다. 사용 가능 여부는 저장소 공개 범위와 GitHub 플랜에 따라 다르다.
4. 검증용 PR에서 의도적인 컴파일 오류가 CI를 실패시키는지 확인하고, 오류 수정 후 통과하는지 확인한다.

워크플로 파일만으로 병합 차단이 강제되지는 않는다. GitHub 원격 실행과 보호 설정은 로컬 테스트와 별도로 확인해야 한다.

## 한계

- H2 테스트는 MySQL 고유 SQL·타입·제약 조건의 호환성을 보장하지 않는다.
- 프론트엔드에는 현재 자동 UI/단위 테스트 명령이 없어 lint·타입 검사·빌드만 검증한다.
- 실행 가능한 JAR 생성은 실제 운영 환경에서의 기동 성공을 보장하지 않는다.
- 배포 자동화(CD)는 이번 설정에 포함하지 않는다.
- 측정 전 캐시로 인한 시간 절감 수치를 성과로 주장하지 않는다.

## 공식 자료

- [GitHub Actions 요금](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [Node 환경과 npm 캐시 설정](https://github.com/actions/setup-node)
- [Java 환경과 Gradle 캐시 설정](https://github.com/actions/setup-java)
