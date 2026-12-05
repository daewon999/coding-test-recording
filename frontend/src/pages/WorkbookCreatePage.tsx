import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Library, Search } from 'lucide-react';
import { createWorkbook, getWorkbookProblems } from '../api/workbookAPI';
import type { Problem } from '../types/problem';
import type { Workbook } from '../types/workbook';

const inputClass = 'mt-2 block w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100';
const cardClass = 'rounded-xl border border-zinc-200 bg-white p-5 shadow-sm md:p-6';
const buttonClass = 'rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50';
const platforms: Record<string, string> = { BOJ: '백준', PROGRAMMERS: '프로그래머스', LEETCODE: 'LeetCode', OTHER: '기타' };

export default function WorkbookCreatePage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Workbook | null>(null);
  const submitting = useRef(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    getWorkbookProblems(controller.signal).then(data => {
      if (!controller.signal.aborted) setProblems(data);
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : '문제를 불러오지 못했습니다.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    if (saved) successHeading.current?.focus();
  }, [saved]);

  const search = query.trim().toLocaleLowerCase();
  const visibleProblems = problems.filter(problem =>
    [problem.title, problem.problemNumber, problem.platform, platforms[problem.platform], problem.tags]
      .some(value => value?.toLocaleLowerCase().includes(search)));
  const selectedProblems = problems.filter(problem => selectedIds.includes(problem.id));

  function toggleProblem(id: number) {
    setSelectedIds(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    if (!title.trim() || title.trim().length > 100 || description.trim().length > 2000) {
      setSaveError('제목은 1~100자, 설명은 2000자 이내로 입력해주세요.');
      titleInput.current?.focus();
      return;
    }
    submitting.current = true;
    setSaving(true);
    setSaveError('');
    try {
      setSaved(await createWorkbook({ title: title.trim(), description: description.trim(), problemIds: selectedIds }));
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : '저장 중 오류가 발생했습니다.');
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  if (saved) return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      <section className={cardClass}>
        <CheckCircle2 className="mb-4 text-green-600" size={32} aria-hidden="true" />
        <h1 ref={successHeading} tabIndex={-1} className="text-2xl font-semibold focus:outline-none">문제집을 만들었어요</h1>
        <h2 className="mt-6 break-words text-lg font-semibold">{saved.title}</h2>
        {saved.description && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-600">{saved.description}</p>}
        <p className="mt-4 text-sm text-zinc-500">담은 문제 {saved.problemCount}개</p>
        {saved.problems.length > 0 ? <ul className="mt-3 divide-y divide-zinc-100">
          {saved.problems.map(problem => <li key={problem.id} className="break-words py-3 text-sm">
            <span className="mr-2 text-zinc-500">{platforms[problem.platform] || problem.platform} {problem.problemNumber}</span>{problem.title}
          </li>)}
        </ul> : <p className="mt-3 text-sm text-zinc-500">빈 문제집으로 저장했습니다.</p>}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" className={buttonClass} onClick={() => {
            setTitle(''); setDescription(''); setSelectedIds([]); setQuery(''); setSaved(null);
          }}>새 문제집 만들기</button>
          <Link to="/" className="text-sm text-zinc-600 hover:text-zinc-900">대시보드로</Link>
        </div>
      </section>
    </main>
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900"><ArrowLeft size={16} aria-hidden="true" />대시보드로</Link>
      <header className="mb-8">
        <div className="mb-3 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600"><Library size={24} aria-hidden="true" /></div>
        <h1 className="text-2xl font-semibold tracking-tight">새 문제집 만들기</h1>
        <p className="mt-2 text-sm text-zinc-500">기록해 둔 문제를 모아 나만의 복습 목록을 만들어보세요.</p>
      </header>
      <form onSubmit={handleSubmit} aria-busy={saving} className="space-y-6">
        <fieldset disabled={saving} className={`${cardClass} space-y-5`}>
          <legend className="sr-only">문제집 정보</legend>
          <h2 className="font-semibold">문제집 정보</h2>
          <div>
            <label htmlFor="workbook-title" className="text-sm font-medium">제목 <span className="text-blue-600">(필수)</span></label>
            <input ref={titleInput} id="workbook-title" value={title} onChange={event => setTitle(event.target.value)} required maxLength={100} placeholder="예: 다시 풀어볼 DP 문제" className={inputClass} aria-describedby="title-count" />
            <p id="title-count" className="mt-1 text-right text-xs text-zinc-500">{title.length}/100</p>
          </div>
          <div>
            <label htmlFor="workbook-description" className="text-sm font-medium">설명 <span className="font-normal text-zinc-500">(선택)</span></label>
            <textarea id="workbook-description" value={description} onChange={event => setDescription(event.target.value)} maxLength={2000} rows={3} placeholder="어떤 목표로 풀어볼 문제집인가요?" className={inputClass} aria-describedby="description-count" />
            <p id="description-count" className="mt-1 text-right text-xs text-zinc-500">{description.length}/2000</p>
          </div>
        </fieldset>
        <fieldset disabled={saving} className={cardClass}>
          <legend className="sr-only">담을 문제 선택</legend>
          <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">담을 문제 선택</h2><span aria-live="polite" className="text-sm font-medium text-blue-600">{selectedIds.length}개 선택</span></div>
          <p className="mt-2 text-sm text-zinc-500">문제를 선택하지 않고 빈 문제집을 만들 수도 있어요.</p>
          {selectedProblems.length > 0 && <div className="mt-4 flex flex-wrap gap-2" aria-label="선택한 문제">
            {selectedProblems.map(problem => <button type="button" key={problem.id} onClick={() => toggleProblem(problem.id)} aria-label={`${problem.title} 선택 해제`} className="max-w-full break-words rounded-lg bg-blue-50 px-3 py-1.5 text-left text-sm text-blue-700 hover:bg-blue-100">{problem.title} ×</button>)}
            <button type="button" onClick={() => setSelectedIds([])} className="px-2 text-xs text-zinc-500 underline">전체 선택 해제</button>
          </div>}
          <label htmlFor="problem-search" className="mt-5 flex items-center gap-2 text-sm font-medium"><Search size={16} aria-hidden="true" />문제 검색</label>
          <input id="problem-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="제목, 번호, 플랫폼, 태그로 검색" className={inputClass} />
          {loading ? <p role="status" className="py-10 text-center text-sm text-zinc-500">문제를 불러오는 중...</p>
            : loadError ? <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700"><p role="alert">{loadError}</p><button type="button" className="mt-2 font-medium underline" onClick={() => { setLoadError(''); setLoading(true); setReload(value => value + 1); }}>다시 불러오기</button></div>
            : problems.length === 0 ? <div className="py-10 text-center text-sm text-zinc-500"><p>아직 기록한 문제가 없습니다.</p><Link to="/solutions/new" className="mt-3 inline-block text-blue-600 underline">풀이 기록하러 가기</Link></div>
            : <><p className="mt-3 text-xs text-zinc-500" aria-live="polite">검색 결과 {visibleProblems.length}개</p><div className="mt-3 max-h-96 space-y-2 overflow-y-auto">
              {visibleProblems.length === 0 && <p className="py-8 text-center text-sm text-zinc-500">검색 결과가 없습니다. 다른 검색어를 입력해주세요.</p>}
              {visibleProblems.map(problem => <label key={problem.id} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${selectedIds.includes(problem.id) ? 'border-blue-300 bg-blue-50' : 'border-zinc-200 hover:bg-zinc-50'}`}>
                <input type="checkbox" checked={selectedIds.includes(problem.id)} onChange={() => toggleProblem(problem.id)} className="mt-1 h-4 w-4 shrink-0 accent-blue-600" />
                <span className="min-w-0 break-words text-sm"><span className="block font-medium">{problem.title}</span><span className="mt-1 block text-xs text-zinc-500">{platforms[problem.platform] || problem.platform} {problem.problemNumber} · 기록 #{problem.id}{problem.tags && ` · ${problem.tags}`}</span></span>
              </label>)}
            </div></>}
        </fieldset>
        {saveError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{saveError}</p>}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5">
          <p className="text-sm text-zinc-600">{selectedIds.length > 0 ? `${selectedIds.length}개 문제를 담아 저장합니다.` : '빈 문제집으로 저장합니다.'}</p>
          <button type="submit" disabled={saving} className={buttonClass}>{saving ? '저장 중...' : '문제집 만들기'}</button>
        </div>
      </form>
    </main>
  );
}
