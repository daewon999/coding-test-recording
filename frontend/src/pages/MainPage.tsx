import { useEffect, useState } from 'react';

import { getAllSolutions } from '../api/solutionAPI';
import type { Solution } from '../types/solution';
import StatsSection from '../components/main/StatsSection';
import RecentSolutionsSection from '../components/main/RecentSolutionsSection';
import ActivityCalendar from '../components/main/ActivityCalendar';
import UpcomingExams from '../components/main/UpcomingExams';

function MainPage() {
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadSolutions() {
      try {
        const data = await getAllSolutions();

        if (!ignore) {
          setSolutions(data);
        }
      } catch {
        if (!ignore) {
          setError('풀이 기록을 불러오지 못했습니다.');
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadSolutions();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      {/* 대시보드 상단 */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            className="font-bold tracking-tight text-zinc-900"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.75rem)', lineHeight: 1.2 }}
          >
            CTR - Coding Test Recording
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            지금까지 쌓아온 풀이 기록을 한눈에 확인하세요.
          </p>
        </div>

      </header>

      <StatsSection
        solutions={solutions}
        isLoading={isLoading}
        error={error}
      />

      <ActivityCalendar />
      <UpcomingExams />

      <RecentSolutionsSection
        solutions={solutions}
        isLoading={isLoading}
        error={error}
      />
    </main>
  );
}

export default MainPage;
