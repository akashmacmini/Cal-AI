export type Gender = 'male' | 'female' | 'other';
export type WorkoutFrequency = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Goal = 'lose_weight' | 'maintain' | 'gain_muscle';
export type GoalSpeed = 'slow' | 'moderate' | 'fast';
export type SubscriptionTier = 'FREE' | 'PREMIUM';

export interface UserProfile {
  id: string;
  privyId: string;
  walletAddress: string | null;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  gender: Gender | null;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  goalWeightKg: number | null;
  goal: Goal | null;
  goalSpeed: GoalSpeed | null;
  workoutFrequency: WorkoutFrequency | null;
  barriers: string[];
  discoverySource: string | null;
  onboardingComplete: boolean;
  subscriptionTier: SubscriptionTier;
  referralCode: string;
  referredById: string | null;
  createdAt: string;
}

export interface NutritionGoals {
  dailyCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
}
