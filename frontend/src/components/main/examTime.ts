const koreanDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function daysUntil(startsAt: string, now = Date.now()): number {
  const date = (value: number) => Date.parse(`${koreanDate.format(value)}T00:00:00Z`);
  return Math.round((date(Date.parse(startsAt)) - date(now)) / 86400000);
}

export function examLabel(startsAt: string, now = Date.now()): string {
  const days = daysUntil(startsAt, now);
  if (days < 0) return `D+${-days}`;
  return days === 0 ? 'D-DAY' : `D-${days}`;
}

export function formatExamTime(startsAt: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short',
  }).format(new Date(startsAt));
}

export function examReminder(startsAt: string, now = Date.now()): string | null {
  const remaining = Date.parse(startsAt) - now;
  if (remaining <= 0) return null;
  if (remaining <= 3600000) return '1시간 이내 시작';
  const days = daysUntil(startsAt, now);
  if (days === 0) return '오늘 시험';
  if (days === 1) return '내일 시험';
  if (days === 7) return '일주일 후 시험';
  return null;
}
