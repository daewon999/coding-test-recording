# CTR 프런트엔드

React와 TypeScript로 구현한 코딩 테스트 기록 화면입니다.

## 실행

저장소 최상위의 [로컬 실행 안내](../README.md#로컬-실행)에 따라 백엔드를 준비한 뒤 이 폴더에서 실행합니다.

```sh
npm ci
npm run dev
```

개발 서버는 http://localhost:5173 에서 실행되며, /api 요청은 http://localhost:8080 으로 전달됩니다. 설정은 vite.config.ts에 있습니다.

## 명령

| 명령 | 용도 |
| --- | --- |
| npm run dev | 개발 서버 |
| npm run build | TypeScript 검사 및 배포 파일 생성 |
| npm run lint | ESLint 검사 |
| npm run preview | 빌드 결과 미리보기 |

개발용 API 프록시는 배포 파일에 포함되지 않습니다. 배포 시에는 /api 요청을 백엔드로 연결하는 설정이 필요합니다.

## Vercel 배포

GitHub 저장소를 Vercel 프로젝트로 연결하고 다음 값을 설정합니다.

| 항목 | 값 |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | frontend |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | npm ci |

vercel.json은 /api 요청을 https://coding-test-recording.onrender.com/api 로 전달합니다. 나머지 화면 경로는 index.html로 연결하여 상세 페이지 직접 접속과 새로고침을 지원합니다. DB 접속 정보는 Render에서만 관리하며 프론트 환경변수에 넣지 않습니다.

배포 후에는 목록 조회, 저장·수정·삭제, 상세 페이지 새로고침을 확인합니다. Render 백엔드가 쉬는 상태이면 첫 API 응답이 지연될 수 있습니다. 이 문서는 저장소의 배포 설정을 기준으로 작성했으며, 배포 화면의 확인 결과는 추후 기록할 예정입니다.

## 소스 구조

- src/pages/: 페이지와 라우트별 화면
- src/components/: 공통 레이아웃, 활동·시험·풀이 UI
- src/api/: 백엔드 요청
- src/types/: API 데이터 타입
