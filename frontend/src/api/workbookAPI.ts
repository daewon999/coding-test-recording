import type { Problem } from '../types/problem';
import type { Workbook, WorkbookRequest } from '../types/workbook';

export async function getWorkbookProblems(signal: AbortSignal): Promise<Problem[]> {
  const response = await fetch('/api/problems', { signal });
  if (!response.ok) throw new Error('문제를 불러오지 못했습니다. 다시 시도해주세요.');
  return response.json();
}

export async function createWorkbook(request: WorkbookRequest): Promise<Workbook> {
  const response = await fetch('/api/workbooks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    throw new Error(response.status === 400
      ? '제목·설명과 선택한 문제를 확인해주세요. 삭제된 문제는 선택을 해제해주세요.'
      : '문제집을 저장하지 못했습니다. 잠시 후 다시 시도해주세요.');
  }
  return response.json();
}
