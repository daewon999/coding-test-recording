import type { Problem } from './problem';

export interface WorkbookRequest {
  title: string;
  description: string;
  problemIds: number[];
}

export interface Workbook {
  id: number;
  title: string;
  description: string;
  problemCount: number;
  problems: Problem[];
  createdAt: string;
  updatedAt: string;
}
