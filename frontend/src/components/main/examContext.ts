import { createContext, useContext } from 'react';
import type { Exam } from '../../api/examAPI';

export const ExamContext = createContext<{
  exams: Exam[]; loading: boolean; error: string; now: number; refresh: () => void;
}>({ exams: [], loading: true, error: '', now: 0, refresh: () => {} });

export function useExams() { return useContext(ExamContext); }
