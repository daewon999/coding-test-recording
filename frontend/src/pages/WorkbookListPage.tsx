import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Library, Plus, Search } from 'lucide-react';
import { getWorkbooks } from '../api/workbookAPI';
import type { Workbook } from '../types/workbook';

export default function WorkbookListPage() {
  const [workbooks, setWorkbooks] = useState<Workbook[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getWorkbooks(controller.signal).then(data => {
      if (!controller.signal.aborted) setWorkbooks(data);
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : '목록을 불러오지 못했습니다.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);

  const search = query.trim().toLocaleLowerCase();
  const visible = workbooks.filter(item => [item.title, item.description].some(text => text.toLocaleLowerCase().includes(search)));
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl font-semibold">내 문제집</h1><p className="mt-2 text-sm text-zinc-500">모아 둔 문제를 다시 풀고, 복습할 목록을 관리하세요.</p></div>
        <Link to="/workbooks/new" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"><Plus size={18} aria-hidden="true" />새 문제집 만들기</Link>
      </header>
      {loading ? <p role="status" className="py-16 text-center text-zinc-500">문제집을 불러오는 중...</p>
        : error ? <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"><p role="alert">{error}</p><button type="button" onClick={() => { setError(''); setLoading(true); setReload(value => value + 1); }} className="mt-3 underline">다시 불러오기</button></div>
        : workbooks.length === 0 ? <section className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center"><Library size={36} className="mx-auto mb-4 text-blue-500" aria-hidden="true" /><h2 className="font-semibold">첫 문제집을 만들어보세요</h2><p className="mt-2 text-sm text-zinc-500">다시 풀고 싶은 문제를 주제별로 모아둘 수 있어요.</p><Link to="/workbooks/new" className="mt-5 inline-block text-sm font-medium text-blue-600 underline">문제집 만들기</Link></section>
        : <>
          <label htmlFor="workbook-search" className="mb-2 flex items-center gap-2 text-sm font-medium"><Search size={16} aria-hidden="true" />문제집 검색</label>
          <input id="workbook-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="제목이나 설명으로 검색" className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          <p className="my-4 text-sm text-zinc-500" aria-live="polite">전체 {workbooks.length}개 · 검색 결과 {visible.length}개</p>
          {visible.length === 0 ? <p className="py-12 text-center text-sm text-zinc-500">검색 결과가 없습니다. 다른 검색어를 입력해주세요.</p>
            : <ul className="grid gap-4 sm:grid-cols-2">{visible.map(item => <li key={item.id} className="min-w-0">
              <Link to={`/workbooks/${item.id}`} className="block h-full rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-colors hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-300">
                <Library size={22} className="mb-4 text-blue-600" aria-hidden="true" />
                <h2 className="break-words text-lg font-semibold">{item.title}</h2>
                <p className="mt-2 line-clamp-2 break-words text-sm text-zinc-500">{item.description || '설명이 없는 문제집입니다.'}</p>
                <div className="mt-5 flex flex-wrap justify-between gap-2 text-xs"><span className="rounded-full bg-blue-50 px-2 py-1 font-medium text-blue-700">문제 {item.problemCount}개</span><span className="py-1 text-zinc-500">수정 {item.updatedAt.slice(0, 10)}</span></div>
              </Link>
            </li>)}</ul>}
        </>}
    </main>
  );
}
