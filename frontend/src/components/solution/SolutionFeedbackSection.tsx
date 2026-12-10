import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Sparkles } from 'lucide-react';
import { sampleSolutionFeedback } from '../../mocks/solutionFeedback';

type Props = { solutionId: number };

export default function SolutionFeedbackSection({ solutionId }: Props) {
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultId = `feedback-result-${solutionId}`;
  const titleId = `feedback-title-${solutionId}`;

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  function showExample() {
    if (timer.current !== null) return;
    setLoading(true);
    setExpanded(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setReady(true);
      setLoading(false);
    }, 800);
  }

  return (
    <section aria-labelledby={titleId} className="border-t border-zinc-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id={titleId} className="font-semibold text-zinc-900">AI 풀이 도움</h3>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">모의 체험</span>
        </div>
        <button
          type="button"
          onClick={showExample}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
            : <Sparkles size={16} aria-hidden="true" />}
          {loading ? '예시 준비 중…' : ready ? '예시 다시 보기' : 'AI 도움 받기'}
        </button>
      </div>
      <p className="mt-3 text-sm leading-6 text-zinc-600">
        실제 AI 호출 없이 결과 화면을 체험합니다. 코드와 본문은 외부로 전송하지 않으며 비용이 발생하지 않습니다.
      </p>
      <p role="status" className="mt-2 text-sm text-zinc-500">
        {loading ? '모의 분석 화면을 준비하고 있습니다…'
          : ready ? '예시 응답을 표시했습니다. 현재 풀이를 분석한 결과가 아닙니다.'
            : '버튼을 누르면 배열 최댓값 찾기 풀이의 고정 예시를 볼 수 있습니다.'}
      </p>
      {ready && !loading && (
        <div className="mt-4">
          <button type="button" aria-expanded={expanded} aria-controls={resultId}
            onClick={() => setExpanded(!expanded)} className="text-sm text-blue-600 underline">
            {expanded ? '예시 결과 접기' : '예시 결과 펼치기'}
          </button>
          <div id={resultId} hidden={!expanded} className="mt-4 space-y-5 rounded-xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
            <p className="text-sm font-semibold text-blue-900">예시 문제: 배열에서 최댓값 찾기</p>
            <div>
              <h4 className="text-sm font-semibold text-zinc-900">접근 방식</h4>
              <p className="mt-2 text-sm leading-7 text-zinc-700">{sampleSolutionFeedback.approach}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-zinc-900">복잡도</h4>
              <dl className="mt-2 grid grid-cols-2 gap-3">
                <div><dt className="text-xs text-zinc-500">시간</dt><dd className="mt-1 font-mono text-sm">{sampleSolutionFeedback.complexity.time}</dd></div>
                <div><dt className="text-xs text-zinc-500">추가 공간</dt><dd className="mt-1 font-mono text-sm">{sampleSolutionFeedback.complexity.space}</dd></div>
              </dl>
              <p className="mt-2 text-sm leading-7 text-zinc-700">{sampleSolutionFeedback.complexity.reasoning}</p>
            </div>
            {[
              { title: '개선점', items: sampleSolutionFeedback.improvements },
              { title: '확인할 경계 사례', items: sampleSolutionFeedback.edgeCases },
              { title: '판단 한계', items: sampleSolutionFeedback.limitations },
            ].map(group => (
              <div key={group.title}>
                <h4 className="text-sm font-semibold text-zinc-900">{group.title}</h4>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                  {group.items.map(item => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
            <p className="border-t border-blue-100 pt-3 text-xs leading-5 text-zinc-500">
              결과는 현재 화면에서만 유지됩니다. 페이지를 새로 열면 초기화됩니다.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
