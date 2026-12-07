import { useState } from 'react';
import type { FormEvent } from 'react';
import { deleteExam, saveExam } from '../api/examAPI';
import type { Exam } from '../api/examAPI';
import { useExams } from '../components/main/examContext';
import { examLabel, examReminder, formatExamTime } from '../components/main/examTime';

const emptyForm = { title: '', startsAt: '', memo: '' };
const field = 'mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300';

export default function ExamPage() {
  const { exams, loading, error, now, refresh } = useExams();
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<number>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [notifications, setNotifications] = useState(() => {
    try { return localStorage.getItem('exam-notifications') === 'on'; } catch { return false; }
  });
  const [notificationMessage, setNotificationMessage] = useState('');
  const upcoming = exams.filter(exam => Date.parse(exam.startsAt) > now);
  const past = exams.filter(exam => Date.parse(exam.startsAt) <= now).reverse();

  function reset() { setForm(emptyForm); setEditing(undefined); }
  function edit(exam: Exam) {
    setEditing(exam.id);
    // API 응답은 한국 시각에 +09:00 오프셋을 붙여 반환합니다.
    setForm({ title: exam.title, startsAt: exam.startsAt.slice(0, 16), memo: exam.memo });
    setActionError(''); setMessage('');
    document.getElementById('exam-title')?.focus();
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!form.title.trim()) { setActionError('시험명을 입력해주세요.'); return; }
    setBusy(true); setActionError(''); setMessage('');
    try {
      await saveExam({ ...form, title: form.title.trim(), memo: form.memo.trim(), startsAt: `${form.startsAt}:00` }, editing);
      setMessage(editing === undefined ? '시험 일정을 등록했습니다.' : '시험 일정을 수정했습니다.');
      reset(); refresh();
    } catch (reason) { setActionError(reason instanceof Error ? reason.message : '저장하지 못했습니다.'); }
    finally { setBusy(false); }
  }
  async function remove(exam: Exam) {
    if (busy || !window.confirm(`“${exam.title}” 시험 일정을 삭제할까요?`)) return;
    setBusy(true); setActionError(''); setMessage('');
    try {
      await deleteExam(exam.id);
      if (editing === exam.id) reset();
      setMessage('시험 일정을 삭제했습니다.'); refresh();
    } catch (reason) { setActionError(reason instanceof Error ? reason.message : '삭제하지 못했습니다.'); }
    finally { setBusy(false); }
  }
  async function toggleNotifications() {
    try {
      if (notifications) {
        localStorage.setItem('exam-notifications', 'off'); setNotifications(false); setNotificationMessage('PC 알림을 껐습니다.'); return;
      }
      if (!('Notification' in window)) { setNotificationMessage('이 브라우저는 PC 알림을 지원하지 않습니다. 화면에서 알림을 확인해주세요.'); return; }
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') { setNotificationMessage('알림 권한이 없습니다. 브라우저 사이트 설정에서 알림을 허용해주세요.'); return; }
      localStorage.setItem('exam-notifications', 'on'); setNotifications(true); refresh();
      setNotificationMessage('이 브라우저에서 PC 알림을 켰습니다.');
    } catch { setNotificationMessage('PC 알림 설정을 저장하지 못했습니다. 브라우저의 알림·저장소 설정을 확인해주세요.'); }
  }

  return <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
    <header><h1 className="text-2xl font-semibold">시험 일정</h1><p className="mt-2 text-sm text-zinc-500">시험까지 남은 시간을 확인하고 미리 준비하세요. 모든 일정은 한국 시간 기준입니다.</p></header>
    <section className="my-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-medium">시험 알림</h2><button type="button" onClick={toggleNotifications} className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-blue-700">PC 알림 {notifications ? '끄기' : '켜기'}</button></div>
      <p className="mt-2 text-sm text-zinc-600">일주일 전·하루 전·당일·시작 1시간 이내에 알려드려요. PC 알림은 이 사이트가 열려 있을 때만 작동하며, 설정은 현재 브라우저에 저장됩니다.</p>
      {notificationMessage && <p role="status" className="mt-2 text-sm">{notificationMessage}</p>}
      {!error && upcoming.some(exam => examReminder(exam.startsAt, now)) && <ul className="mt-3 space-y-1 text-sm text-blue-800">{upcoming.filter(exam => examReminder(exam.startsAt, now)).map(exam => <li key={exam.id} className="break-words">{examReminder(exam.startsAt, now)} · {exam.title}</li>)}</ul>}
    </section>
    {message && <p role="status" className="mb-4 text-sm text-green-700">{message}</p>}
    {actionError && <p role="alert" className="mb-4 text-sm text-red-700">{actionError}</p>}
    <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
      <form onSubmit={submit} className="rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold">{editing === undefined ? '새 시험 등록' : '시험 일정 수정'}</h2>
        <fieldset disabled={busy} className="space-y-4 disabled:opacity-60">
          <label className="block text-sm font-medium" htmlFor="exam-title">시험명<input id="exam-title" required maxLength={100} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className={field} placeholder="예: 상반기 코딩 테스트" /></label>
          <label className="block text-sm font-medium" htmlFor="exam-start">시험 날짜·시간 (한국 시간)<input id="exam-start" type="datetime-local" required min="1000-01-01T00:00" max="9999-12-31T23:59" value={form.startsAt} onChange={e => setForm({ ...form, startsAt: e.target.value })} className={field} /></label>
          <label className="block text-sm font-medium" htmlFor="exam-memo">메모<textarea id="exam-memo" maxLength={2000} rows={4} value={form.memo} onChange={e => setForm({ ...form, memo: e.target.value })} className={field} placeholder="준비물이나 복습할 내용을 적어보세요." /></label>
          <div className="flex gap-3"><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">{busy ? '처리 중...' : editing === undefined ? '일정 등록' : '수정 저장'}</button>{editing !== undefined && <button type="button" onClick={() => { reset(); setActionError(''); }} className="px-3 py-2 text-sm text-zinc-600">수정 취소</button>}</div>
        </fieldset>
      </form>
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">{showPast ? '시작 시각이 지난 시험' : '다가오는 시험'} ({showPast ? past.length : upcoming.length})</h2><button type="button" onClick={() => setShowPast(!showPast)} className="text-sm text-blue-600 underline">{showPast ? '다가오는 시험 보기' : '지난 시험 보기'}</button></div>
        {loading ? <p role="status" className="py-10 text-center text-zinc-500">시험 일정을 불러오는 중...</p>
          : error ? <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700"><p role="alert">{error}</p><button onClick={refresh} className="mt-2 underline">다시 불러오기</button></div>
          : (showPast ? past : upcoming).length === 0 ? <p className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">{showPast ? '지난 시험이 없습니다.' : '다가오는 시험이 없습니다. 새 시험을 등록해보세요.'}</p>
          : <ul className="space-y-4">{(showPast ? past : upcoming).map(exam => <li key={exam.id} className="rounded-xl border border-zinc-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3"><h3 className="min-w-0 break-words font-semibold">{exam.title}</h3><span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{examLabel(exam.startsAt, now)}</span></div>
            <p className="mt-2 text-sm text-zinc-600">{formatExamTime(exam.startsAt)}{showPast ? ' · 시작 시각 지남' : ''}</p>
            {exam.memo && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-zinc-600">{exam.memo}</p>}
            <div className="mt-4 flex gap-4 text-sm"><button disabled={busy} onClick={() => edit(exam)} className="text-blue-600 underline disabled:opacity-50" aria-label={`${exam.title} 수정`}>수정</button><button disabled={busy} onClick={() => remove(exam)} className="text-red-600 underline disabled:opacity-50" aria-label={`${exam.title} 삭제`}>삭제</button></div>
          </li>)}</ul>}
      </section>
    </div>
  </main>;
}
