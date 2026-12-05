import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { deleteWorkbook, getWorkbook } from '../api/workbookAPI';
import type { Workbook } from '../types/workbook';
import WorkbookCreatePage from './WorkbookCreatePage';

const platforms: Record<string, string> = { BOJ: '백준', PROGRAMMERS: '프로그래머스', LEETCODE: 'LeetCode', OTHER: '기타' };
function safeUrl(value: string) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
}

export default function WorkbookDetailPage({ edit = false }: { edit?: boolean }) {
  const { workbookId = '' } = useParams();
  return <WorkbookContent key={`${workbookId}-${edit}`} id={workbookId} edit={edit} />;
}

function WorkbookContent({ id, edit }: { id: string; edit: boolean }) {
  const navigate = useNavigate();
  const [workbook, setWorkbook] = useState<Workbook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const deleteLock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    getWorkbook(id, controller.signal).then(data => {
      if (!controller.signal.aborted) setWorkbook(data);
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : '문제집을 불러오지 못했습니다.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, reload]);

  async function handleDelete() {
    if (!workbook || deleteLock.current) return;
    if (!window.confirm(`“${workbook.title}” 문제집을 삭제할까요? 원본 문제와 풀이 기록은 유지됩니다.`)) return;
    deleteLock.current = true;
    setDeleting(true);
    setDeleteError('');
    try { await deleteWorkbook(workbook.id); navigate('/workbooks', { replace: true }); }
    catch (reason) { setDeleteError(reason instanceof Error ? reason.message : '삭제하지 못했습니다.'); }
    finally { deleteLock.current = false; setDeleting(false); }
  }

  if (edit && workbook && !loading && !error) return <WorkbookCreatePage workbook={workbook} />;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      <Link to="/workbooks" className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900"><ArrowLeft size={16} aria-hidden="true" />문제집 목록으로</Link>
      {loading ? <p role="status" className="py-12 text-center text-zinc-500">문제집을 불러오는 중...</p>
        : error ? <section className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"><p role="alert">{error}</p><button type="button" className="mt-3 underline" onClick={() => { setError(''); setLoading(true); setReload(value => value + 1); }}>다시 불러오기</button></section>
        : workbook && <>
          <header className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h1 className="break-words text-2xl font-semibold">{workbook.title}</h1>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-zinc-600">{workbook.description || '설명이 없는 문제집입니다.'}</p>
            <p className="mt-4 text-xs text-zinc-500">생성 {workbook.createdAt.slice(0, 10)} · 수정 {workbook.updatedAt.slice(0, 10)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!deleting && <Link to={`/workbooks/${workbook.id}/edit`} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"><Pencil size={16} aria-hidden="true" />문제집 수정</Link>}
              <button type="button" disabled={deleting} onClick={handleDelete} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"><Trash2 size={16} aria-hidden="true" />{deleting ? '삭제 중...' : '문제집 삭제'}</button>
            </div>
            {deleteError && <p role="alert" className="mt-4 text-sm text-red-700">{deleteError}</p>}
          </header>
          <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold">담긴 문제 <span className="text-blue-600">{workbook.problemCount}개</span></h2>
            {workbook.problems.length === 0 ? <p className="py-8 text-center text-sm text-zinc-500">아직 담긴 문제가 없습니다. 문제집 수정에서 추가해보세요.</p>
              : <ul className="divide-y divide-zinc-100">{workbook.problems.map(problem => {
                const url = safeUrl(problem.url);
                return <li key={problem.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1"><h3 className="break-words text-sm font-medium">{problem.title}</h3><p className="mt-1 break-words text-xs text-zinc-500">{platforms[problem.platform] || problem.platform} {problem.problemNumber}{problem.tags && ` · ${problem.tags}`}</p></div>
                  {url && <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${problem.title} 원문 열기 (새 탭)`} className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">원문 열기<ExternalLink size={14} aria-hidden="true" /></a>}
                </li>;
              })}</ul>}
          </section>
        </>}
    </main>
  );
}
