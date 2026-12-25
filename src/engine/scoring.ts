export interface StepScoreInput {
  attempts: number;
  hintUsed: boolean;
}

export const FIRST_TRY_POINTS = 10;
export const RETRY_POINTS = 5;
export const HINT_PENALTY = 2;

export function calculateStepScore({ attempts, hintUsed }: StepScoreInput): number {
  const base = attempts <= 1 ? FIRST_TRY_POINTS : RETRY_POINTS;
  const penalty = hintUsed ? HINT_PENALTY : 0;
  return Math.max(0, base - penalty);
}
