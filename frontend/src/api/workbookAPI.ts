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

export async function getWorkbooks(signal: AbortSignal): Promise<Workbook[]> {
  const response = await fetch('/api/workbooks', { signal });
  if (!response.ok) throw new Error('문제집 목록을 불러오지 못했습니다.');
  return response.json();
}

export async function getWorkbook(id: string, signal: AbortSignal): Promise<Workbook> {
  const response = await fetch(`/api/workbooks/${encodeURIComponent(id)}`, { signal });
  if (!response.ok) throw new Error(response.status === 404 ? '문제집을 찾을 수 없습니다.' : '문제집을 불러오지 못했습니다.');
  return response.json();
}

export async function updateWorkbook(id: number, request: WorkbookRequest): Promise<Workbook> {
  const response = await fetch(`/api/workbooks/${id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request),
  });
  if (!response.ok) throw new Error(response.status === 404 ? '문제집이 삭제되었거나 존재하지 않습니다.'
    : response.status === 400 ? '제목·설명과 선택한 문제를 확인해주세요.' : '변경 내용을 저장하지 못했습니다.');
  return response.json();
}

export async function deleteWorkbook(id: number): Promise<void> {
  const response = await fetch(`/api/workbooks/${id}`, { method: 'DELETE' });
  // 이미 삭제된 경우도 목록으로 돌아갈 수 있도록 처리합니다.
  if (!response.ok && response.status !== 404) throw new Error('문제집을 삭제하지 못했습니다. 다시 시도해주세요.');
}
