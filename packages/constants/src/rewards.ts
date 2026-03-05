export const REWARD_AMOUNTS = {
  MEAL_LOG_PHOTO: 2.0,
  MEAL_LOG_OTHER: 1.0,
  CONFIRMED_ESTIMATE: 1.0,
  DAILY_COMPLETION: 5.0,
  REFERRAL_REFERRER: 10.0,
  REFERRAL_REFEREE: 5.0,
} as const;

export const DAILY_REWARD_CAP = 5;

export const STREAK_MULTIPLIERS: Record<number, number> = {
  7: 2.0,
  14: 2.5,
  30: 3.0,
  60: 3.5,
  90: 4.0,
};

export const PREMIUM_MULTIPLIER = 1.5;

export const PREMIUM_STREAK_THRESHOLD = 30;
