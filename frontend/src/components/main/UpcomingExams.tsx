import { Link } from 'react-router-dom';
import { useExams } from './examContext';
import { examLabel, examReminder, formatExamTime } from './examTime';

export default function UpcomingExams() {
  const { exams, loading, error, now, refresh } = useExams();
  const upcoming = exams.filter(exam => Date.parse(exam.startsAt) > now).slice(0, 3);
  return <section className="mt-8 rounded-xl border border-zinc-200 bg-white p-6">
    <div className="flex items-center justify-between gap-4"><h2 className="text-lg font-semibold">다가오는 시험</h2><Link to="/exams" className="text-sm text-blue-600 underline">시험 일정 관리</Link></div>
    {loading ? <p role="status" className="mt-4 text-sm text-zinc-500">시험 일정을 불러오는 중...</p>
      : error ? <div className="mt-4 text-sm text-red-700"><p role="alert">{error}</p><button onClick={refresh} className="mt-2 underline">다시 불러오기</button></div>
      : upcoming.length === 0 ? <p className="mt-4 text-sm text-zinc-500">다가오는 시험이 없습니다. 시험을 등록하고 D-day를 확인하세요.</p>
      : <ul className="mt-4 grid gap-3 lg:grid-cols-3">{upcoming.map(exam => <li key={exam.id} className="min-w-0 rounded-lg bg-blue-50 p-4">
        <span className="font-bold text-blue-700">{examLabel(exam.startsAt, now)}</span><h3 className="mt-2 break-words font-medium">{exam.title}</h3>
        <p className="mt-1 text-xs text-zinc-600">{formatExamTime(exam.startsAt)}</p>
        {examReminder(exam.startsAt, now) && <p className="mt-2 text-sm font-medium text-blue-700">{examReminder(exam.startsAt, now)}</p>}
      </li>)}</ul>}
  </section>;
}
