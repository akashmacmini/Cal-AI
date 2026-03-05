import { STREAK_MULTIPLIERS, PREMIUM_MULTIPLIER, PREMIUM_STREAK_THRESHOLD } from '@calai/constants';

export function getStreakMultiplier(currentStreak: number, isPremium: boolean): number {
  let multiplier = 1.0;
  const thresholds = Object.keys(STREAK_MULTIPLIERS)
    .map(Number)
    .sort((a, b) => b - a);

  for (const threshold of thresholds) {
    if (currentStreak >= threshold) {
      if (!isPremium && threshold > PREMIUM_STREAK_THRESHOLD) continue;
      multiplier = STREAK_MULTIPLIERS[threshold];
      break;
    }
  }

  if (isPremium) {
    multiplier *= PREMIUM_MULTIPLIER;
  }

  return multiplier;
}
