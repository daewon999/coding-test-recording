export interface Exam {
  id: number;
  title: string;
  startsAt: string;
  memo: string;
}

export type ExamRequest = Omit<Exam, 'id'>;

export async function getExams(signal: AbortSignal): Promise<Exam[]> {
  const response = await fetch('/api/exams', { signal });
  if (!response.ok) throw new Error('시험 일정을 불러오지 못했습니다.');
  return response.json();
}

export async function saveExam(data: ExamRequest, id?: number): Promise<Exam> {
  const response = await fetch(id === undefined ? '/api/exams' : `/api/exams/${id}`, {
    method: id === undefined ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(response.status === 404 ? '이미 삭제된 일정입니다. 목록을 새로고침해주세요.'
    : response.status === 400 ? '시험명과 날짜·시간을 확인해주세요.' : '일정을 저장하지 못했습니다. 다시 시도해주세요.');
  return response.json();
}

export async function deleteExam(id: number): Promise<void> {
  const response = await fetch(`/api/exams/${id}`, { method: 'DELETE' });
  if (!response.ok && response.status !== 404) throw new Error('일정을 삭제하지 못했습니다. 다시 시도해주세요.');
}
