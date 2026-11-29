import type { SolutionUpdateRequest } from '../../types/solution';
import { lazy, Suspense } from 'react';

const CodeEditor = lazy(() => import('./CodeEditor'));

type Props = {
  form: SolutionUpdateRequest;
  disabled?: boolean;
  onChange: <K extends keyof SolutionUpdateRequest>(key: K, value: SolutionUpdateRequest[K]) => void;
};

export default function SolutionFields({ form, onChange: change, disabled = false }: Props) {
  const inputClass =
  'mt-2 block w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-500';
  const labelClass = 'text-sm font-medium text-zinc-700';

  return (
    <>
          <div>
            <label htmlFor="language" className={labelClass}>사용 언어</label>
            <input id="language" list="code-languages" value={form.language} onChange={(e) => change('language', e.target.value)} required maxLength={255} className={inputClass} />
            <datalist id="code-languages">
              {['Python', 'Java', 'C++', 'C', 'JavaScript', 'TypeScript', 'C#', 'Go', 'Kotlin', 'Rust', 'Swift'].map(language => <option key={language} value={language} />)}
            </datalist>
          </div>
          <div>
            <div className={labelClass}>풀이 코드</div>
            <Suspense fallback={<p role="status" className="mt-2 flex h-[500px] items-center justify-center rounded-lg bg-[#1e1e1e] text-sm text-zinc-300">코드 에디터를 불러오는 중입니다...</p>}>
              <CodeEditor value={form.code} language={form.language} disabled={disabled} onChange={value => change('code', value)} />
            </Suspense>
          </div>
          <div>
            <label htmlFor="memo" className={labelClass}>풀이 메모 (선택)</label>
            <textarea id="memo" value={form.memo} onChange={(e) => change('memo', e.target.value)} rows={5} className={inputClass + ' resize-y leading-6'} />
          </div>
          <div>
            <label htmlFor="correct" className={labelClass}>정답 여부</label>
            <select id="correct" value={String(form.correct)} onChange={(e) => change('correct', e.target.value === 'true')} className={inputClass}>
              <option value="true">정답</option>
              <option value="false">오답</option>
            </select>
          </div>
          <div>
            <label htmlFor="solvedDate" className={labelClass}>풀이 날짜</label>
            <input id="solvedDate" type="date" required value={form.solvedDate} onChange={(e) => change('solvedDate', e.target.value)} className={inputClass} />
          </div>
    </>
  );
}
