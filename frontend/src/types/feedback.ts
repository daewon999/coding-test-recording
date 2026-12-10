export interface SolutionFeedback {
  approach: string;
  complexity: { time: string; space: string; reasoning: string };
  improvements: string[];
  edgeCases: string[];
  limitations: string[];
}
