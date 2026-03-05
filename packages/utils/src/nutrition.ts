import { ACTIVITY_MULTIPLIERS, MACRO_CALORIES } from '@calai/constants';

export function calculateBMR(weightKg: number, heightCm: number, age: number, gender: 'male' | 'female' | 'other'): number {
  // Mifflin-St Jeor
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === 'female' ? base - 161 : base + 5;
}

export function calculateTDEE(bmr: number, activityLevel: string): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.55;
  return Math.round(bmr * multiplier);
}

export function calculateMacroSplit(calories: number, goal: string): { proteinG: number; carbsG: number; fatG: number } {
  let proteinPct: number, carbsPct: number, fatPct: number;
  switch (goal) {
    case 'lose_weight':
      proteinPct = 0.35; carbsPct = 0.35; fatPct = 0.30;
      break;
    case 'gain_muscle':
      proteinPct = 0.30; carbsPct = 0.45; fatPct = 0.25;
      break;
    default: // maintain
      proteinPct = 0.30; carbsPct = 0.40; fatPct = 0.30;
  }
  return {
    proteinG: Math.round((calories * proteinPct) / MACRO_CALORIES.protein),
    carbsG: Math.round((calories * carbsPct) / MACRO_CALORIES.carbs),
    fatG: Math.round((calories * fatPct) / MACRO_CALORIES.fat),
  };
}

export function calculateGoalCalories(tdee: number, goal: string, speed: string): number {
  const deficits: Record<string, number> = { slow: 250, moderate: 500, fast: 750 };
  const deficit = deficits[speed] || 500;
  switch (goal) {
    case 'lose_weight': return tdee - deficit;
    case 'gain_muscle': return tdee + Math.round(deficit * 0.6);
    default: return tdee;
  }
}
