# GitHub Actions로 빌드와 테스트 자동화

## 도입 이유

수정할 때마다 빌드와 테스트를 직접 실행하다 보면 빠뜨리기 쉽다. main으로 보내는 PR과 main에 반영된 코드에 같은 검사를 적용하려고 GitHub Actions를 붙였다. 설정을 코드와 함께 관리할 수 있고 별도 서버도 필요하지 않았다.

## 구성

[ci.yml](../../../.github/workflows/ci.yml)에서 프런트엔드와 백엔드를 별도 작업으로 실행한다. PR, main 푸시, 수동 실행을 지원한다.

| 작업 | 환경 | 검사 |
| --- | --- | --- |
| 프런트엔드 | Node 22.18.0 | 의존성 설치, ESLint, TypeScript 검사, Vite 빌드 |
| 백엔드 | Java 17, PostgreSQL 17 | Gradle 테스트, 실행 JAR 생성 |

백엔드는 `postgres-test` 프로필과 임시 PostgreSQL 컨테이너를 사용한다. 로컬 기본 테스트는 H2로 실행한다. CI에서는 `AI_FEEDBACK_ENABLED=false`로 외부 AI 호출을 끈다.

npm과 Gradle 의존성을 캐시하고, 같은 브랜치의 새 실행이 시작되면 이전 실행을 취소한다. 각 작업의 제한 시간은 15분이며 CI 토큰에는 저장소 읽기 권한만 부여했다.

## 로컬에서 확인하기

`frontend` 폴더에서:

```sh
npm ci
npm run lint
npm run build
```

`backend` 폴더에서 PowerShell로:

```powershell
$env:AI_FEEDBACK_ENABLED='false'
.\gradlew.bat --no-daemon clean test bootJar
```

위 백엔드 명령은 기본 H2 설정을 사용한다. CI와 같은 DB로 확인하려면 [PostgreSQL 테스트 설정](../../postgresql-setup.md)을 참고한다.

## 확인한 결과

2026년 12월 14일 로컬에서 프런트 검사와 백엔드 `clean test bootJar`를 통과했다. 당시 테스트 13개 중 5개는 로컬에만 보관한 AI 테스트였다.

이후 CI를 PostgreSQL 환경으로 바꿨고, 12월 17일 커밋 `192a354`의 GitHub Actions 성공을 확인했다. 배포 과정은 [Docker와 Render 기록](../../backend-docker.md)에 정리했다.

## 앞으로 개선하고 싶은 점

프런트엔드는 현재 린트·타입 검사·빌드로 확인한다. 저장과 삭제, 필터 전환처럼 자주 쓰는 흐름부터 자동 테스트를 붙이고 싶다. 백엔드는 로컬에만 있는 검증 코드를 정리해 CI에서도 같은 동작을 확인할 수 있도록 할 예정이다.

CI 성공을 병합과 배포 조건으로 연결하는 것도 다음 단계다. 워크플로 실행과 별개로 main 브랜치 보호 설정을 확인하고, 실패한 변경이 실제로 병합되지 않는지 점검하려고 한다. 배포 뒤에는 서버 기동과 주요 API 응답까지 확인하도록 확장하고 싶다.
