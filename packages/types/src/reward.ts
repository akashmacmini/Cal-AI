export type RewardType =
  | 'MEAL_LOG'
  | 'CONFIRMED_ESTIMATE'
  | 'DAILY_COMPLETION'
  | 'STREAK_BONUS'
  | 'REFERRAL_BONUS'
  | 'CHALLENGE_REWARD';

export type RewardStatus = 'PENDING' | 'CONFIRMED' | 'FAILED';

export interface RewardTransaction {
  id: string;
  userId: string;
  type: RewardType;
  amount: number;
  multiplier: number;
  foodLogId: string | null;
  txHash: string | null;
  status: RewardStatus;
  createdAt: string;
}

export interface Streak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastLogDate: string | null;
  multiplier: number;
}

export interface StakingPosition {
  id: string;
  userId: string;
  poolAddress: string;
  poolName: string;
  stakedAmount: number;
  earnedRewards: number;
  apy: number;
  txHash: string;
  createdAt: string;
}

export interface Challenge {
  id: string;
  brandName: string;
  title: string;
  description: string;
  targetFood: string;
  rewardAmount: number;
  startsAt: string;
  endsAt: string;
  participantCount: number;
}

export interface EarningsData {
  period: 'daily' | 'weekly' | 'monthly';
  data: { date: string; amount: number }[];
  breakdown: {
    mealLogs: number;
    streakBonuses: number;
    dailyCompletion: number;
    referrals: number;
    challenges: number;
  };
  total: number;
}

export interface WalletInfo {
  address: string;
  balanceStrk: number;
  balanceUsd: number;
}

export interface ReferralStats {
  code: string;
  totalReferred: number;
  totalEarned: number;
  friends: { displayName: string; earnedAmount: number; joinedAt: string }[];
}
