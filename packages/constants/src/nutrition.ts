export const DEFAULT_NUTRITION_GOALS = {
  dailyCalories: 2000,
  proteinG: 150,
  carbsG: 200,
  fatG: 67,
  waterMl: 2500,
};

export const MACRO_CALORIES = {
  protein: 4,
  carbs: 4,
  fat: 9,
} as const;

export const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};
