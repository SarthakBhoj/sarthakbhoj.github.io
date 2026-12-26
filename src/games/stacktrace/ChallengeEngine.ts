import type { StacktraceChallenge } from './challenges';

export interface StacktraceEvaluation {
  correct: boolean;
  roundPoints: number;
  nextStreak: number;
  nextLives: number;
}

export function evaluateStacktraceRound(params: {
  challenge: StacktraceChallenge;
  lineHit: boolean;
  fixHit: boolean;
  timedOut: boolean;
  secondsRemaining: number;
  hintUsed: boolean;
  currentStreak: number;
  currentLives: number;
}): StacktraceEvaluation {
  const {
    challenge,
    lineHit,
    fixHit,
    timedOut,
    secondsRemaining,
    hintUsed,
    currentStreak,
    currentLives,
  } = params;

  if (timedOut || !lineHit || !fixHit) {
    return {
      correct: false,
      roundPoints: 0,
      nextStreak: 0,
      nextLives: Math.max(0, currentLives - 1),
    };
  }

  const nextStreak = currentStreak + 1;
  const speedBonus = Math.min(50, Math.round((secondsRemaining / Math.max(1, challenge.timeLimitSec)) * 50));
  const streakBonus = Math.max(0, (nextStreak - 1) * 20);
  const rawTotal = challenge.basePoints + speedBonus + streakBonus;
  const roundPoints = hintUsed ? Math.round(rawTotal * 0.65) : rawTotal;

  return {
    correct: true,
    roundPoints,
    nextStreak,
    nextLives: currentLives,
  };
}
