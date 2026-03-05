export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type InputMethod = 'photo' | 'manual' | 'voice' | 'barcode' | 'search';

export interface Macros {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  sugarG?: number;
}

export interface FoodLogEntry {
  id: string;
  userId: string;
  mealType: MealType;
  inputMethod: InputMethod;
  foodName: string;
  imageUrl: string | null;
  aiCalories: number | null;
  confirmedCalories: number;
  macros: Macros;
  userConfirmed: boolean;
  servingSize: string | null;
  servingCount: number;
  createdAt: string;
}

export interface FoodAnalysisResult {
  foodName: string;
  calories: number;
  macros: Macros;
  servingSize: string;
  confidence: number;
}

export interface CustomFood {
  id: string;
  userId: string;
  name: string;
  calories: number;
  macros: Macros;
  servingSize: string;
}

export interface ExerciseLog {
  id: string;
  userId: string;
  exerciseType: 'run' | 'weights' | 'cardio' | 'yoga' | 'other';
  name: string;
  durationMin: number;
  caloriesBurned: number;
  createdAt: string;
}

export interface WeightEntry {
  id: string;
  userId: string;
  weightKg: number;
  recordedAt: string;
}
