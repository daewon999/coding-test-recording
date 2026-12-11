import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Sparkles } from 'lucide-react';
import { requestSolutionFeedback } from '../../api/feedbackAPI';
import type { SolutionFeedback } from '../../types/feedback';

type Props = { solutionId: number };

function formatTokens(value: number | null | undefined) {
  return value == null ? '정보 없음' : `${value.toLocaleString('ko-KR')} 토큰`;
}

export default function SolutionFeedbackSection({ solutionId }: Props) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<SolutionFeedback | null>(null);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(true);
  const request = useRef<AbortController | null>(null);
  const resultId = `feedback-result-${solutionId}`;
  const titleId = `feedback-title-${solutionId}`;

  useEffect(() => () => { request.current?.abort(); }, []);

  async function analyze() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");
    setExpanded(true);
    try {
      const result = await requestSolutionFeedback(solutionId, controller.signal);
      if (!controller.signal.aborted) setFeedback(result);
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "피드백 요청에 실패했습니다.");
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <section aria-labelledby={titleId} className="border-t border-zinc-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id={titleId} className="font-semibold text-zinc-900">AI 풀이 도움</h3>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">Gemini</span>
        </div>
        <button
          type="button"
          onClick={analyze}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
            : <Sparkles size={16} aria-hidden="true" />}
          {loading ? '분석 중…' : error ? '다시 시도' : feedback ? '다시 분석' : 'AI 도움 받기'}
        </button>
      </div>
      <p className="mt-3 text-sm leading-6 text-zinc-600">
        버튼을 누르면 저장된 문제 본문·코드·언어를 Gemini에 보내 분석합니다. 무료 등급에서는 입력과 응답이 서비스 개선에 사용될 수 있습니다.
      </p>
      <p role="status" className="mt-2 text-sm text-zinc-500">
        {loading ? 'Gemini가 풀이를 분석하고 있습니다…'
          : feedback ? 'AI 피드백은 참고용이며 실제 실행·채점 결과가 아닙니다.'
            : '본문이 없으면 코드만 검토합니다. 다시 분석할 때마다 새로운 요청이 발생합니다.'}
      </p>
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}{feedback ? " 이전 분석 결과를 유지합니다." : ""}</p>}
      {feedback && (
        <div className="mt-4">
          <button type="button" aria-expanded={expanded} aria-controls={resultId}
            onClick={() => setExpanded(!expanded)} className="text-sm text-blue-600 underline">
            {expanded ? '결과 접기' : '결과 펼치기'}
          </button>
          <div id={resultId} hidden={!expanded} className="mt-4 space-y-5 rounded-xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
            <p className="text-sm font-semibold text-blue-900">저장된 풀이 분석 결과</p>
            <div className="rounded-lg border border-blue-100 bg-white p-4">
              <h4 className="text-sm font-semibold text-zinc-900">이번 분석 사용량</h4>
              <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div><dt className="text-xs text-zinc-500">응답 시간</dt><dd className="mt-1 text-sm font-medium">{feedback.metrics ? `${(feedback.metrics.durationMs / 1000).toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}초` : '정보 없음'}</dd></div>
                <div><dt className="text-xs text-zinc-500">입력</dt><dd className="mt-1 text-sm font-medium">{formatTokens(feedback.metrics?.inputTokens)}</dd></div>
                <div><dt className="text-xs text-zinc-500">출력</dt><dd className="mt-1 text-sm font-medium">{formatTokens(feedback.metrics?.outputTokens)}</dd></div>
                <div><dt className="text-xs text-zinc-500">합계</dt><dd className="mt-1 text-sm font-medium">{formatTokens(feedback.metrics?.totalTokens)}</dd></div>
              </dl>
              {feedback.metrics?.model && <p className="mt-3 break-all text-xs text-zinc-500">모델: {feedback.metrics.model}</p>}
              <p className="mt-3 text-xs leading-5 text-zinc-500">서버의 AI 요청 시작부터 응답 변환까지 측정한 시간입니다. 토큰은 공급자가 반환한 사용량이며, 제공되지 않은 값은 정보 없음으로 표시합니다.</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-zinc-900">접근 방식</h4>
              <p className="mt-2 text-sm leading-7 text-zinc-700">{feedback.approach}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-zinc-900">복잡도</h4>
              <dl className="mt-2 grid grid-cols-2 gap-3">
                <div><dt className="text-xs text-zinc-500">시간</dt><dd className="mt-1 font-mono text-sm">{feedback.complexity.time}</dd></div>
                <div><dt className="text-xs text-zinc-500">추가 공간</dt><dd className="mt-1 font-mono text-sm">{feedback.complexity.space}</dd></div>
              </dl>
              <p className="mt-2 text-sm leading-7 text-zinc-700">{feedback.complexity.reasoning}</p>
            </div>
            {[
              { title: '개선점', items: feedback.improvements },
              { title: '확인할 경계 사례', items: feedback.edgeCases },
              { title: '판단 한계', items: feedback.limitations },
            ].map(group => (
              <div key={group.title}>
                <h4 className="text-sm font-semibold text-zinc-900">{group.title}</h4>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                  {group.items.length ? group.items.map((item, index) => <li key={index}>{item}</li>) : <li>제안된 항목이 없습니다.</li>}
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
