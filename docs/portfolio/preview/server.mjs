// Documentation preview only: renders the real frontend with in-memory sample data.
// Run from repository root: node docs/portfolio/preview/server.mjs
import { fileURLToPath } from 'node:url';
import { createServer } from '../../../frontend/node_modules/vite/dist/node/index.js';

const root = fileURLToPath(new URL('../../../frontend/', import.meta.url));
const day = offset => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const problems = [
  ['배열의 최댓값 찾기', '배열 · 순회'],
  ['중복 원소 확인', '해시 · 집합'],
  ['정렬된 배열에서 값 찾기', '이분 탐색'],
  ['괄호 짝 검사', '스택'],
  ['격자에서 최단 거리', 'BFS · 그래프'],
].map(([title, tags], i) => ({ id: i + 1, platform: 'DEMO', problemNumber: String(i + 1).padStart(3, '0'),
  title, tags, url: '', content: i === 0
    ? '문서용 예제입니다. 비어 있지 않은 정수 배열 values에서 가장 큰 값을 반환하세요.\n예: [3, 1, 8, 2] → 8\n음수만 있는 배열도 입력될 수 있습니다.'
    : 'CTR 화면 소개를 위해 만든 예시 문제입니다.' }));
const solutions = Array.from({ length: 24 }, (_, i) => {
  const problem = problems[i % problems.length];
  const solvedDate = day(-Math.floor((23 - i) * 2.5));
  return { id: i + 1, problemId: problem.id, platform: problem.platform, problemNumber: problem.problemNumber,
    problemTitle: problem.title, problemTags: problem.tags, language: 'Python', correct: i % 4 !== 0,
    solvedDate, createdAt: `${solvedDate}T19:30:00`, updatedAt: `${solvedDate}T19:30:00`,
    code: ['def maximum(values):\n    best = values[0]\n    for value in values[1:]:\n        best = max(best, value)\n    return best',
      'def has_duplicates(values):\n    return len(values) != len(set(values))',
      'from bisect import bisect_left\n\ndef contains(values, target):\n    i = bisect_left(values, target)\n    return i < len(values) and values[i] == target',
      'def balanced(text):\n    depth = 0\n    for ch in text:\n        depth += 1 if ch == "(" else -1\n        if depth < 0:\n            return False\n    return depth == 0',
      '# 문서용 풀이 기록 예시\n# 큐에 시작점을 넣고 방문하지 않은 인접 칸을 탐색한다.'][i % 5],
    memo: i % 5 === 0 ? '초기값을 0으로 두면 음수만 있는 배열에서 실패한다.\n첫 원소를 초기값으로 사용하고, 원소가 하나인 경우도 확인했다.\n리스트 슬라이싱은 추가 공간을 사용하므로 인덱스 순회로 개선할 수 있다.'
      : '다시 풀 때 경계 조건과 시간 복잡도를 함께 확인하기. (문서용 예시 기록)' };
}).reverse();
const counts = new Map();
for (const s of solutions) counts.set(s.solvedDate, (counts.get(s.solvedDate) ?? 0) + 1);
const activity = { startDate: day(-364), endDate: day(0), days: [...counts].map(([date, count]) => ({ date, count })) };
const exams = [{ id: 1, title: '주간 모의 코딩 테스트', startsAt: `${day(3)}T14:00:00`, memo: '문서용 예시 일정' }];
const workbooks = [{ id: 1, title: '다시 풀어볼 기본 알고리즘', description: '배열·해시·이분 탐색을 복습하는 문서용 문제집',
  problems: problems.slice(0, 3), problemCount: 3, createdAt: `${day(-7)}T18:00:00`, updatedAt: `${day(-1)}T18:00:00` }];

const server = await createServer({ root, configFile: `${root}/vite.config.ts`,
  server: { host: '127.0.0.1', port: 4175, strictPort: true, open: false },
  plugins: [{ name: 'documentation-fixtures', configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url, 'http://127.0.0.1');
      const path = url.pathname;
      if (!path.startsWith('/api/')) return next();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      const send = (value, status = 200) => { res.statusCode = status; res.end(JSON.stringify(value)); };
      if (req.method !== 'GET') return send({ detail: '문서 미리보기에서는 저장과 AI 호출을 실행하지 않습니다.' }, 405);
      if (path === '/api/solutions') return send(solutions);
      if (path === '/api/solutions/activity') return send(activity);
      if (path === '/api/solutions/page') {
        const query = (url.searchParams.get('query') ?? '').toLowerCase();
        const correct = url.searchParams.get('correct');
        const rows = solutions.filter(s => `${s.problemTitle} ${s.problemTags}`.toLowerCase().includes(query)
          && (correct === null || s.correct === (correct === 'true')));
        const number = Math.max(0, Number(url.searchParams.get('page')) || 0);
        const size = Math.max(1, Math.min(100, Number(url.searchParams.get('size')) || 5));
        return send({ content: rows.slice(number * size, (number + 1) * size), number, size, totalElements: rows.length, totalPages: Math.ceil(rows.length / size) });
      }
      const history = path.match(/^\/api\/solutions\/problem\/(\d+)$/);
      if (history) return send(solutions.filter(s => s.problemId === Number(history[1])));
      const solution = path.match(/^\/api\/solutions\/(\d+)$/);
      if (solution) { const value = solutions.find(s => s.id === Number(solution[1])); return send(value ?? {}, value ? 200 : 404); }
      if (path === '/api/problems') return send(problems);
      const problem = path.match(/^\/api\/problems\/(\d+)$/);
      if (problem) { const value = problems.find(p => p.id === Number(problem[1])); return send(value ?? {}, value ? 200 : 404); }
      if (path === '/api/exams') return send(exams);
      if (path === '/api/workbooks') return send(workbooks);
      if (path === '/api/workbooks/1') return send(workbooks[0]);
      return send({ detail: '문서 미리보기에서 지원하지 않는 요청입니다.' }, 404);
    });
  } }],
});
await server.listen();
console.log('CTR documentation preview: http://127.0.0.1:4175 (sample data; no DB or AI calls)');
