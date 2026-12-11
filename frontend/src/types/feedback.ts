export interface SolutionFeedback {
  approach: string;
  complexity: { time: string; space: string; reasoning: string };
  improvements: string[];
  edgeCases: string[];
  limitations: string[];
  metrics?: {
    inputTokens: number | null;
    outputTokens: number | null;
    totalTokens: number | null;
    durationMs: number;
    model: string | null;
  };
}
