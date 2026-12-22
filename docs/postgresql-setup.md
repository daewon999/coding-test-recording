# PostgreSQL 및 무료 배포 준비

## 변경 내용

- MySQL JDBC 드라이버를 PostgreSQL로 교체했다.
- Problem.content의 MySQL 전용 MEDIUMTEXT를 PostgreSQL에서도 지원하는 TEXT로 변경했다.
- postgres 프로필은 DB_URL, DB_USERNAME, DB_PASSWORD 환경변수를 사용한다. 기존 로컬 application.properties는 덮어쓰지 않았다.
- 기본 로컬 테스트는 H2를 유지한다. CI는 PostgreSQL 17 서비스 컨테이너와 postgres-test 프로필로 같은 테스트를 실행한다.
- postgres-test의 create-drop은 테스트 전용이다. 실제 데이터가 있는 DB 주소를 TEST_DB_URL에 지정하지 않는다.

## Neon Free 연결

1. https://neon.com 에 로그인하고 Free 플랜으로 PostgreSQL 프로젝트를 생성한다. CI와 맞추려면 PostgreSQL 17을 선택한다.
2. Connect에서 호스트, DB 이름, 사용자 이름, 비밀번호를 확인한다. 이 값은 저장소나 채팅에 공유하지 않는다.
3. 아래 환경변수를 백엔드를 실행하는 터미널이나 배포 서비스의 Environment에 등록한다.

```powershell
$env:SPRING_PROFILES_ACTIVE='postgres'
$env:DB_URL='jdbc:postgresql://YOUR_HOST/neondb?sslmode=require'
$env:DB_USERNAME='YOUR_USER'
$env:DB_PASSWORD='YOUR_PASSWORD'
$env:AI_FEEDBACK_ENABLED='false'
# backend 디렉터리에서 실행
.\gradlew.bat bootRun
```

DB 이름이 neondb가 아니면 실제 이름으로 바꾼다. Neon의 postgresql://user:password@host/db 형태를 그대로 DB_URL에 붙이지 않는다. Java용 jdbc:postgresql://host/db 형식으로 지정하고 사용자와 비밀번호는 분리한다. .env 파일은 이 프로젝트에서 자동으로 읽히지 않으므로 실제 프로세스 환경변수로 설정해야 한다.

기존 로컬 설정에 spring.datasource.* 등의 값이 있더라도 postgres 프로필이 같은 키를 덮어쓴다. 연결 풀은 최대 5개, 최소 유휴 연결 0개로 제한했다.

## 배포 서비스

DB는 Neon, 백엔드는 Render를 사용하는 구성이다. 무료 플랜의 저장소·사용량 한도는 바뀔 수 있으므로 설정할 때 [Neon 요금](https://neon.com/pricing)과 [Render 무료 서비스 안내](https://render.com/docs/free)를 확인한다. AI 호출 요금은 인프라 비용과 별개다. DB 연결부터 확인할 때는 `AI_FEEDBACK_ENABLED=false`로 실행한다.

## PostgreSQL 테스트

로컬 기본 테스트는 H2를 사용한다. CI와 같은 DB로 실행하려면 데이터가 없는 테스트 전용 PostgreSQL을 준비하고 다음 값을 설정한다. `postgres-test`는 테이블을 생성하고 제거하므로 개발·배포 DB를 연결하면 안 된다.

```powershell
$env:SPRING_PROFILES_ACTIVE='postgres-test'
$env:TEST_DB_URL='jdbc:postgresql://localhost:5432/record_test'
$env:TEST_DB_USERNAME='YOUR_TEST_USER'
$env:TEST_DB_PASSWORD='YOUR_TEST_PASSWORD'
# backend 폴더에서 실행
.\gradlew.bat test
```
## 첫 연결 검증과 데이터 이전

빈 PostgreSQL DB에 연결하면 기본 DB_DDL_AUTO=update로 데모용 테이블을 생성한다. 이는 버전별 DB 마이그레이션을 대신하지 않는다. 장기 운영 전 Flyway 등의 스키마 변경 이력 관리를 도입한다.

연결 후 문제·풀이 생성, 조회, 수정, 삭제와 앱 재시작 후 데이터 유지를 확인한다. 컨테이너와 실제 Neon 연결을 확인한 결과는 [Docker 실행 기록](backend-docker.md)에 정리했다.

이번 변경은 연결 대상과 코드의 호환 설정 변경이다. 기존 MySQL 데이터는 삭제하거나 자동 복사하지 않았다. 기존 기록을 옮기려면 백업 후 별도 이관 및 ID·관계·날짜·한글 데이터 검증이 필요하다.

## 검증 기록 (2026-12-15)

- 로컬 기본 H2 테스트 및 clean test bootJar 통과.
- 사용자가 Neon PostgreSQL 접속 설정을 수정하고 비밀번호를 재설정한 뒤 백엔드 정상 기동을 확인했다.
- 이후 12월 16일 임시 PostgreSQL에서 생성·조회·수정·삭제와 재시작을, 17일 실제 Neon에서 생성·조회와 재시작 후 데이터 유지를 확인했다.
- PostgreSQL 서비스 컨테이너를 사용하는 CI를 추가했다. 12월 17일 커밋 `192a354`의 원격 CI 성공을 확인했다.
- 기존 MySQL 데이터 이관은 수행하지 않았다.
