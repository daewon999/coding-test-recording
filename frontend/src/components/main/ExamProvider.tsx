import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { getExams } from '../../api/examAPI';
import type { Exam } from '../../api/examAPI';
import { examReminder } from './examTime';
import { ExamContext } from './examContext';

export default function ExamProvider({ children }: { children: ReactNode }) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [now, setNow] = useState(Date.now);
  const sent = useRef(new Set<string>());

  useEffect(() => {
    const controller = new AbortController();
    getExams(controller.signal).then(data => {
      if (!controller.signal.aborted) { setExams(data); setError(''); }
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : '시험 일정을 불러오지 못했습니다.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    const timer = window.setInterval(() => { setNow(Date.now()); setRevision(value => value + 1); }, 60000);
    const focus = () => { setNow(Date.now()); setRevision(value => value + 1); };
    window.addEventListener('focus', focus);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', focus); };
  }, []);

  useEffect(() => {
    if (error || !('Notification' in window) || Notification.permission !== 'granted') return;
    try { if (localStorage.getItem('exam-notifications') !== 'on') return; } catch { return; }
    for (const exam of exams) {
      const reminder = examReminder(exam.startsAt, now);
      if (!reminder) continue;
      const key = `exam-reminder:${exam.id}:${exam.startsAt}:${reminder}`;
      try {
        if (sent.current.has(key) || localStorage.getItem(key)) continue;
        const notification = new Notification(`${reminder} · ${exam.title}`, {
          body: '시험 일정에서 준비 내용을 확인하세요.', tag: key,
        });
        notification.onclick = () => { window.focus(); notification.close(); };
        sent.current.add(key);
        localStorage.setItem(key, 'sent');
      } catch { /* 지원하지 않는 브라우저에서도 화면 알림은 계속 표시합니다. */ }
    }
  }, [exams, now, error]);

  return <ExamContext.Provider value={{ exams, loading, error, now, refresh: () => setRevision(value => value + 1) }}>{children}</ExamContext.Provider>;
}
