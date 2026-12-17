# 백엔드 Docker 실행

## 설계

backend/Dockerfile은 두 단계로 구성한다. Java 17 JDK와 저장소의 Gradle Wrapper로 bootJar를 빌드하고, 최종 Java 17 JRE 이미지에는 JAR만 복사한다. 최종 프로세스는 root가 아닌 app(uid 10001)으로 실행한다. 테스트는 CI가 담당하고 Docker 빌드는 실행 JAR을 만든다.

.dockerignore는 빌드 입력을 허용 목록으로 관리한다. 로컬 application.properties, .env, 기존 build 결과 및 테스트 코드는 제외한다. 현재 리소스는 application-postgres.properties만 포함하므로 필요한 리소스 추가 시 허용 목록도 갱신한다.

SPRING_PROFILES_ACTIVE=postgres를 기본값으로 사용한다. DB 비밀번호는 실행 시 환경변수로 전달한다. JAVA_TOOL_OPTIONS의 MaxRAMPercentage=65.0은 힙 상한 비율이며 JVM 전체 메모리 상한을 의미하지 않는다. PORT는 PostgreSQL 프로필의 server.port에서 읽고, EXPOSE 8080은 기본 포트 안내다.

## 빌드와 Neon 연결 실행

Docker Desktop을 실행하고 저장소 루트에서:

```powershell
docker build -t ctr-backend:local ./backend
```

Neon 접속 정보가 이미 설정된 PowerShell에서 실행한다. 이 문서와 Dockerfile에는 실제 비밀번호를 저장하지 않는다. 아래는 호스트 8081을 사용하므로 기존 8080 백엔드와 함께 실행할 수 있다.

```powershell
docker run --rm --name ctr-backend -p 127.0.0.1:8081:8080 --memory 512m -e DB_URL -e DB_USERNAME -e DB_PASSWORD -e AI_FEEDBACK_ENABLED=false ctr-backend:local
```

DB_URL은 jdbc:postgresql://실제호스트/DB이름?sslmode=require 형식이다. 환경변수는 해당 PowerShell 프로세스에 있어야 하며 다른 터미널에 자동 공유되지 않는다. API 주소는 http://localhost:8081/api/problems 이다. 프론트 연결은 별도로 프록시/API 주소를 맞춰야 한다.

## 검증 결과 (2026-12-16)

- Docker Desktop Linux 엔진에서 이미지 ctr-backend:local 빌드 성공.
- Neon과 분리한 임시 PostgreSQL 17.12 컨테이너로 검증했다.
- 문제와 풀이 생성, 한글·줄바꿈·코드·정답 여부 조회 일치 확인.
- 풀이 수정 후 백엔드 컨테이너를 재시작하고 값 유지 확인.
- 풀이 삭제 후 목록에서 제거 확인.
- PORT=10000, 컨테이너 메모리 제한 512MB에서 위 동작 확인. 부하 테스트 결과는 아니다.
- 컨테이너 프로세스 uid=10001(app) 확인.
- 검증 컨테이너와 임시 DB 볼륨·네트워크는 작업 후 제거한다. 빌드 이미지는 남긴다.
- 실행 터미널에 Neon 접속 환경변수가 없어 이 이미지의 실제 Neon 연결은 아직 확인하지 않았다.

## Neon 연결 검증 결과 (2026-12-17)

- 커밋 192a354의 GitHub Actions CI 성공 확인.
- 사용자 환경변수의 DB 접속 정보를 전달한 ctr-backend 컨테이너에서 실제 Neon DB 연결 확인.
- /api/solutions/record로 테스트 문제와 풀이 생성 성공(문제 ID 1, 풀이 ID 1).
- 풀이 상세·문제 상세·문제별 풀이 목록 조회 성공. 코드, 한글, 줄바꿈, 날짜, 정답 여부가 요청 값과 일치함을 확인.
- docker restart ctr-backend 실행 후 문제·풀이를 다시 조회하고, 재시작 전후 응답의 모든 필드가 동일함을 확인.
- 테스트 데이터([연결 테스트] 두 수 더하기)는 확인용으로 남겨뒀다. 실제 접속 정보는 이 문서에 저장하지 않는다.

## Render 첫 배포 결과 (2026-12-17)

- GitHub main 브랜치의 커밋 801bd4c로 첫 배포를 완료했다. Render가 저장소의 코드와 Dockerfile로 이미지를 빌드하고 백엔드를 실행한다.
- 서비스: coding-test-recording / 런타임: Docker / Root Directory: backend / 리전: Singapore / 플랜: Free(512MB).
- DB_URL, DB_USERNAME, DB_PASSWORD는 Render 환경변수로 등록했다. 실제 값은 문서에 저장하지 않는다. AI_FEEDBACK_ENABLED=false로 AI 기능은 비활성화했다.
- Auto-Deploy는 Off로 설정했다. 현재 GitHub CI와 Render 자동 배포는 연결하지 않았다.
- 배포 로그에서 Tomcat 포트 10000, Started BackendApplication, Your service is live를 확인했다. 해당 실행의 애플리케이션 시작 시간은 107.803초였다.
- 공개 주소: https://coding-test-recording.onrender.com
- 공개 API GET /api/problems에서 테스트 문제 ID 1([연결 테스트] 두 수 더하기) 조회 성공.
- 공개 API GET /api/solutions/1에서 풀이 ID 1, 문제 ID 1, Java, 정답 여부 true, 풀이 날짜 2026-12-17 조회 성공.
- 이번 공개 API 검증 범위는 조회다. Render를 통한 저장·수정·삭제 및 프론트 연동은 아직 검증하지 않았다.
- 무료 인스턴스는 비활성 상태에서 내려갈 수 있으므로 이후 첫 요청에 지연이 발생할 수 있다.

## 다음 단계

프론트 배포와 공개 백엔드 API 연결을 진행하고, Render를 통한 저장·조회 흐름을 검증한다. 이후 CI 성공을 조건으로 자동 배포를 연결한다. dev/main 개발 흐름과 개발용·운영용 DB 분리도 설정한다. 현재 로컬과 Render가 같은 Neon DB를 사용하므로 로컬의 데이터 변경도 동일한 DB에 반영된다.
