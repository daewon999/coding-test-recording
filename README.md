# CTR · Coding Test Recording

코딩 테스트 문제와 풀이를 기록하고, 문제집과 시험 일정으로 학습을 관리하는 웹 서비스입니다.

## 주요 기능

- **문제와 풀이 기록**: 문제 정보·본문과 풀이 코드·메모·정답 여부를 저장하고, 같은 문제의 풀이 이력을 조회합니다.
- **학습 활동**: 활동 달력과 정답·오답 필터로 풀이 기록을 돌아봅니다.
- **문제집**: 문제를 묶어 나만의 문제집을 관리합니다.
- **시험 일정**: 시험 일정과 D-day를 확인하고, 사이트가 열려 있을 때 알림을 받습니다.
- **AI 풀이 피드백**: Gemini로 접근 방식·복잡도·개선점·경계 사례를 검토하고 토큰 사용량과 응답 시간을 확인합니다. AI 피드백은 코드 실행이나 정답 판정을 대신하지 않습니다.

## 기술 스택

| 영역 | 구성 |
| --- | --- |
| 프런트엔드 | React 19, TypeScript, Vite, Tailwind CSS, Monaco Editor |
| 백엔드 | Java 17, Spring Boot 4, Spring Data JPA |
| 데이터베이스 | PostgreSQL · 테스트용 H2 |
| AI | Spring AI, Gemini OpenAI 호환 API |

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

PostgreSQL에 개발용 데이터베이스를 만든 뒤 예제 설정을 복사하고 접속 정보를 입력합니다. 기존 application.properties는 보존하고 아래 환경변수로 PostgreSQL 프로필을 활성화합니다.

```powershell
cd backend
Copy-Item src/main/resources/application.properties.example src/main/resources/application.properties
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

## 검증

각 명령은 해당 폴더에서 실행합니다. 백엔드 테스트는 H2 메모리 DB를 사용합니다.

```powershell
# backend/
.\gradlew.bat test

# frontend/
npm run lint
npm run build
```

## 문서

- [문서 안내](docs/README.md)
- [문제집 API](docs/workbooks-api.md)
- [시험 일정 API](docs/exams-api.md)
- [AI 피드백 API](docs/ai-feedback-api.md)
- [설계·개발 기록](docs/portfolio/README.md)

PostgreSQL 및 무료 DB 연결: [설정 안내](docs/postgresql-setup.md)
