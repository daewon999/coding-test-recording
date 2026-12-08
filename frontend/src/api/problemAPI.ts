import type { ProblemDetail } from '../types/problem';

export async function getProblem(id: number, signal: AbortSignal): Promise<ProblemDetail> {
  const response = await fetch(`/api/problems/${id}`, { signal });
  if (!response.ok) throw new Error(response.status === 404
    ? '문제를 찾을 수 없습니다. 백엔드가 최신 버전인지 확인해주세요.'
    : '문제 내용을 불러오지 못했습니다. 다시 시도해주세요.');
  return response.json();
}

export async function updateProblemContent(id: number, content: string, signal: AbortSignal): Promise<ProblemDetail> {
  const response = await fetch(`/api/problems/${id}/content`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }), signal,
  });
  if (!response.ok) throw new Error(response.status === 400
    ? '문제 내용은 20,000자 이내로 입력해주세요.'
    : response.status === 404 ? '수정할 문제를 찾을 수 없습니다.'
      : '문제 내용을 저장하지 못했습니다. 입력한 내용은 유지됩니다.');
  return response.json();
}
