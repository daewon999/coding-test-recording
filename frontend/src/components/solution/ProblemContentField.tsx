import { PROBLEM_CONTENT_MAX_LENGTH } from '../../types/problem';

type Props = { value: string; onChange: (value: string) => void; disabled?: boolean };

export default function ProblemContentField({ value, onChange, disabled = false }: Props) {
  const tooLong = value.length > PROBLEM_CONTENT_MAX_LENGTH;
  return <div>
    <label htmlFor="problem-content" className="text-sm font-medium text-zinc-700">문제 내용 (선택)</label>
    <p id="problem-content-help" className="mt-2 text-xs leading-5 text-zinc-500">문제 설명, 입력·출력 형식, 제약 조건, 예제를 함께 붙여넣어주세요. 공백과 줄바꿈은 그대로 저장됩니다.</p>
    <textarea id="problem-content" value={value} onChange={event => onChange(event.target.value)}
      disabled={disabled} rows={10} aria-invalid={tooLong} aria-describedby="problem-content-help problem-content-count"
      className="mt-2 block w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm leading-6 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-zinc-50"
      placeholder="문제 설명과 예제를 입력하세요." />
    <p id="problem-content-count" className={`mt-2 text-xs ${tooLong ? 'text-red-700' : 'text-zinc-500'}`}>
      {value.length.toLocaleString()} / {PROBLEM_CONTENT_MAX_LENGTH.toLocaleString()}자{tooLong ? ' · 최대 길이를 초과했습니다. 내용을 줄여주세요.' : ' · 일부 이모지는 2자로 계산됩니다.'}
    </p>
  </div>;
}
