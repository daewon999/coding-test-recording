import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { getProblem, updateProblemContent } from '../../api/problemAPI';
import { PROBLEM_CONTENT_MAX_LENGTH } from '../../types/problem';
import ProblemContentField from './ProblemContentField';

type Props = { problemId: number; initialDraft?: string; onDraftDismissed: () => void };

export default function ProblemContentSection({ problemId, initialDraft, onDraftDismissed }: Props) {
  const [content, setContent] = useState('');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);
  const savingRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getProblem(problemId, controller.signal).then(problem => {
      if (!controller.signal.aborted) { setContent(problem.content); setLoadError(''); }
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setLoadError(reason instanceof Error ? reason.message : '문제 내용을 불러오지 못했습니다.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => { controller.abort(); savingRequest.current?.abort(); };
  }, [problemId, reload]);

  function startEditing(value: string) {
    setDraft(value); setSaveError(''); setMessage(''); setEditing(true); setExpanded(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingRequest.current) return;
    if (draft.length > PROBLEM_CONTENT_MAX_LENGTH) { setSaveError('문제 내용은 20,000자 이내로 입력해주세요.'); return; }
    const controller = new AbortController();
    savingRequest.current = controller;
    setSaving(true); setSaveError(''); setMessage('');
    try {
      const problem = await updateProblemContent(problemId, draft, controller.signal);
      if (controller.signal.aborted) return;
      setContent(problem.content); setEditing(false);
      setMessage(problem.content.length > 0 ? '문제 내용을 저장했습니다.' : '문제 내용을 비웠습니다.');
      onDraftDismissed();
    } catch (reason) {
      if (!controller.signal.aborted) setSaveError(reason instanceof Error ? reason.message : '저장하지 못했습니다. 입력한 내용은 유지됩니다.');
    } finally {
      savingRequest.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }

  return <section id="problem-content-section" aria-labelledby="problem-content-title" className="mt-6 scroll-mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="problem-content-title" className="text-lg font-semibold">문제 내용</h2>
      {!loading && !loadError && !editing && <div className="flex gap-4 text-sm">
        {content.length > 0 && <button type="button" aria-expanded={expanded} aria-controls="problem-content-body" onClick={() => setExpanded(!expanded)} className="text-zinc-600 underline">{expanded ? '접기' : '펼치기'}</button>}
        <button type="button" onClick={() => startEditing(content)} className="text-blue-600 underline">{content.length > 0 ? '문제 내용 수정' : '문제 내용 추가'}</button>
      </div>}
    </div>
    {loading ? <p role="status" className="mt-3 text-sm text-zinc-500">문제 내용을 불러오는 중...</p>
      : loadError ? <div className="mt-3 text-sm text-red-700"><p role="alert">{loadError}</p><button type="button" onClick={() => { setLoading(true); setReload(value => value + 1); }} className="mt-2 underline">문제 내용 다시 불러오기</button></div>
      : <>
        {initialDraft !== undefined && <div className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          <p>기존 문제를 재사용해 작성 화면에서 입력한 본문은 저장되지 않았습니다. 내용을 불러온 뒤 확인하고 저장할 수 있습니다.</p>
          {!editing && <div className="mt-2 flex flex-wrap gap-4"><button type="button" onClick={() => startEditing(initialDraft)} className="underline">입력했던 본문 불러오기</button><button type="button" onClick={onDraftDismissed} className="underline">임시 본문 버리기</button></div>}
        </div>}
        {editing ? <form onSubmit={save} className="mt-4" aria-busy={saving}>
          <p className="mb-4 text-sm text-zinc-600">같은 문제의 모든 풀이가 이 본문을 공유합니다. 저장하면 기존 본문을 교체하며, 모두 지우고 저장하면 본문을 비웁니다.</p>
          <ProblemContentField value={draft} onChange={setDraft} disabled={saving} />
          {saveError && <p role="alert" className="mt-3 text-sm text-red-700">{saveError}</p>}
          <div className="mt-4 flex gap-3"><button type="submit" disabled={saving || draft.length > PROBLEM_CONTENT_MAX_LENGTH} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? '저장 중...' : '문제 내용 저장'}</button>
            <button type="button" disabled={saving} onClick={() => { setEditing(false); setSaveError(''); }} className="px-3 py-2 text-sm text-zinc-600 disabled:opacity-50">수정 취소</button></div>
        </form> : content.length === 0 ? <p className="mt-3 text-sm text-zinc-500">저장된 문제 내용이 없습니다. 문제 설명과 예제를 추가해보세요.</p>
          : <div id="problem-content-body" hidden={!expanded} className="mt-4 max-h-[600px] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-zinc-50 p-4 text-sm leading-7 text-zinc-800">{content}</div>}
        {message && <p role="status" className="mt-3 text-sm text-green-700">{message}</p>}
      </>}
  </section>;
}
