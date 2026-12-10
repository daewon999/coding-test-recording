import type { SolutionFeedback } from '../types/feedback';

export async function requestSolutionFeedback(id: number, signal: AbortSignal): Promise<SolutionFeedback> {
  const response = await fetch(`/api/solutions/${id}/feedback`, { method: 'POST', signal });
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const detail = body && typeof body === 'object' && 'detail' in body ? body.detail : null;
    throw new Error(typeof detail === 'string' ? detail : '피드백을 받지 못했습니다. 잠시 후 다시 시도해주세요.');
  }
  return response.json();
}
