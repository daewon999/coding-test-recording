# CTR · Coding Test Recording

풀었던 코딩 테스트 문제와 코드를 모아두고 다시 찾아볼 수 있는 웹 서비스입니다. 같은 문제를 여러 번 풀면 풀이 이력을 함께 볼 수 있고, 다시 풀 문제는 문제집에 묶어 관리할 수 있습니다.

## 화면 미리보기

<img src="docs/portfolio/assets/dashboard.jpg" alt="CTR 대시보드: 풀이 통계·활동·시험 일정·최근 풀이, 문서용 예시 데이터" width="360" />

로컬에서 실행한 화면입니다. 문제·풀이·일정은 소개용 예시이며, 통계도 예시 데이터를 기준으로 표시됩니다.

[대표 화면 더 보기](docs/portfolio/screenshots.md) · [ERD](docs/portfolio/erd.md) · [같은 문제에 풀이 쌓기](docs/portfolio/case-studies/problem-solution-recording.md) · [AI 피드백 호출과 오류 처리](docs/portfolio/case-studies/ai-feedback-boundaries.md)

## 주요 기능

- **문제와 풀이 기록**: 문제 정보·본문과 풀이 코드·메모·정답 여부를 저장하고, 같은 문제의 풀이 이력을 조회합니다.
- **학습 활동**: 달력에서 풀이 날짜를 확인하고, 정답·오답을 골라 봅니다.
- **문제집**: 문제를 묶어 나만의 문제집을 관리합니다.
- **시험 일정**: 시험 일정과 D-day를 확인하고, 사이트가 열려 있을 때 알림을 받습니다.
- **AI 풀이 피드백**: 저장한 코드에 대해 Gemini의 리뷰를 받고 토큰 사용량과 응답 시간을 확인합니다. 코드를 실행하거나 정답을 채점하는 기능은 아닙니다.

## 기술 스택

| 영역 | 구성 |
| --- | --- |
| 프런트엔드 | React 19, TypeScript, Vite, Tailwind CSS, Monaco Editor |
| 백엔드 | Java 17, Spring Boot 4, Spring Data JPA |
| 데이터베이스 | PostgreSQL · 테스트용 H2 |
| AI | Spring AI, Gemini OpenAI 호환 API |

## 시스템 아키텍처

![CTR 시스템 아키텍처: Vercel의 React에서 Render의 Spring Boot API를 호출하고 Neon PostgreSQL 및 Gemini에 연결하며 GitHub Actions로 테스트와 빌드를 수행하는 흐름](docs/portfolio/assets/ctr-architecture.svg)

- **기록 관리**: React 화면에서 REST API를 호출하면 Spring Boot의 Controller → Service → Repository 계층을 거쳐 PostgreSQL에 문제·풀이·문제집·시험 일정을 저장하거나 조회합니다.
- **AI 피드백**: 백엔드가 저장된 문제 본문·풀이 코드·언어를 읽고, 조회 트랜잭션이 끝난 뒤 Spring AI를 통해 Gemini를 호출합니다. 피드백과 사용량은 화면에 표시하며 DB에는 저장하지 않습니다.
- **배포 구성**: 저장소 설정 기준으로 Vercel이 프런트엔드를 제공하고 `/api` 요청을 Render의 Spring Boot로 전달하며, 데이터는 Neon PostgreSQL에 저장합니다.
- **CI**: `main` 푸시와 `main` 대상 PR에서 GitHub Actions가 프런트엔드 검사·빌드와 백엔드 테스트·빌드를 수행합니다. 그림은 CI와 자동 배포가 연결되어 있음을 의미하지 않습니다.
- **로컬 개발**: Vite 개발 서버(`:5173`)가 `/api` 요청을 Spring Boot(`:8080`)로 프록시합니다.

## 프로젝트 구조

```text
coding-test-recording/
├── backend/       # Spring Boot API, Gradle Wrapper, 백엔드 테스트
├── frontend/      # React 화면, API 클라이언트
└── docs/          # 기능별 API 문서와 개발 기록
```

문제 정보(Problem)와 풀이 기록(Solution)을 분리하여 한 문제에 여러 풀이를 저장합니다. 프런트엔드 개발 서버는 /api 요청을 백엔드의 8080 포트로 전달합니다.

## 로컬 실행

Java 17, Node.js 22.12 이상과 npm, PostgreSQL을 준비합니다. 아래 명령은 저장소 최상위에서 시작하는 PowerShell 기준입니다. macOS/Linux에서는 Gradle 명령을 ./gradlew로 바꿉니다.

### 1. 백엔드

PostgreSQL에 개발용 데이터베이스를 만든 뒤 아래 환경변수를 설정합니다. `application.properties`가 없는 경우에만 예제 파일을 복사합니다.

```powershell
cd backend
if (!(Test-Path src/main/resources/application.properties)) {
    Copy-Item src/main/resources/application.properties.example src/main/resources/application.properties
}
$env:SPRING_PROFILES_ACTIVE='postgres'
$env:DB_URL='jdbc:postgresql://localhost:5432/coding_test_recording'
$env:DB_USERNAME='YOUR_DB_USERNAME'
$env:DB_PASSWORD='YOUR_DB_PASSWORD'
.\gradlew.bat bootRun
```

예제는 coding_test_recording 데이터베이스와 8080 포트를 사용합니다. 실제 접속 설정 파일은 Git에서 제외됩니다. ddl-auto=update는 로컬 개발용 설정입니다.

### 2. 프런트엔드

새 터미널을 열고 저장소 최상위에서 실행합니다.

```powershell
cd frontend
npm ci
npm run dev
```

브라우저에서 http://localhost:5173 으로 접속합니다.

### 3. AI 피드백 설정 (선택)

백엔드를 실행할 터미널에 GEMINI_API_KEY 환경변수를 설정합니다. GEMINI_MODEL로 모델을 바꾸거나 AI_FEEDBACK_ENABLED=false로 기능을 끌 수 있습니다. 키가 없어도 일반 기록 기능은 사용할 수 있으며, AI 요청에는 설정 안내가 반환됩니다.

AI 버튼을 누르면 저장된 문제 본문·풀이 코드·언어가 Gemini로 전송됩니다. 결과는 DB에 저장하지 않습니다. 상세 설정과 제한은 [AI 피드백 API](docs/ai-feedback-api.md)를 참고하세요.

## 테스트와 빌드

각 명령은 해당 폴더에서 실행합니다. 로컬 백엔드 테스트는 기본으로 H2 메모리 DB를 사용하고, GitHub Actions에서는 PostgreSQL로 실행합니다.

```powershell
# backend/
.\gradlew.bat test

# frontend/
npm run lint
npm run build
```

## 앞으로 개선하고 싶은 점

풀이가 많아져도 필요한 기록을 편하게 찾을 수 있도록 목록 조회와 검색을 개선하고 싶습니다. AI 피드백은 여러 알고리즘 예제로 품질을 살펴보고, 같은 코드의 분석 결과를 다시 활용하는 방향을 생각하고 있습니다. 저장·삭제처럼 자주 쓰는 동작의 자동 테스트도 보강할 예정입니다.

## 문서

- [문서 안내](docs/README.md)
- [문제집 API](docs/workbooks-api.md)
- [시험 일정 API](docs/exams-api.md)
- [AI 피드백 API](docs/ai-feedback-api.md)
- [설계·개발 기록](docs/portfolio/README.md)

PostgreSQL 및 무료 DB 연결: [설정 안내](docs/postgresql-setup.md)
