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

## 비용과 주소

2026-12-15 공식 안내 기준:

- Neon Free: 월 $0, 카드 불필요, 기간 제한 없음. 프로젝트별 저장소 1 GB, 월 100 CU-hours와 외부 전송 5 GB 한도가 있다. https://neon.com/pricing
- Render의 무료 Web Service와 Static Site에는 onrender.com 기본 주소가 제공된다. 별도 도메인을 구매하지 않아도 접속할 수 있다. https://render.com/docs/your-first-deploy
- Render 무료 서버는 15분 미사용 시 정지하고 재접속 시 기동 시간이 필요하다. 빌드·트래픽 등 무료 한도도 적용된다. https://render.com/docs/free
- AI API 사용 비용은 DB·서버·주소 비용과 별개다. 무료 인프라 확인 중에는 AI_FEEDBACK_ENABLED=false를 사용한다.

## 첫 연결 검증과 데이터 이전

빈 PostgreSQL DB에 연결하면 기본 DB_DDL_AUTO=update로 데모용 테이블을 생성한다. 이는 버전별 DB 마이그레이션을 대신하지 않는다. 장기 운영 전 Flyway 등의 스키마 변경 이력 관리를 도입한다.

연결 후 문제·풀이 생성, 조회, 수정, 삭제와 앱 재시작 후 데이터 유지를 확인한다. PostgreSQL 실연결 검증 전에는 DB 전환 완료로 기록하지 않는다.

이번 변경은 연결 대상과 코드의 호환 설정 변경이다. 기존 MySQL 데이터는 삭제하거나 자동 복사하지 않았다. 기존 기록을 옮기려면 백업 후 별도 이관 및 ID·관계·날짜·한글 데이터 검증이 필요하다.

## 검증 기록 (2026-12-15)

- 로컬 기본 H2 테스트 및 clean test bootJar 통과.
- 사용자가 Neon PostgreSQL 접속 설정을 수정하고 비밀번호를 재설정한 뒤 백엔드 정상 기동을 확인했다.
- PostgreSQL에서의 화면 저장·조회·수정·삭제와 재시작 후 데이터 유지 검증은 별도로 남아 있다.
- PostgreSQL 서비스 컨테이너를 사용하는 GitHub Actions 설정을 추가했다. 이 변경의 원격 CI 실행은 푸시 후 확인해야 한다.
- 기존 MySQL 데이터 이관은 수행하지 않았다.
