export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
}

export interface AuthLoginRequest {
  privyToken: string;
}

export interface AuthLoginResponse {
  token: string;
  refreshToken: string;
  user: import('./user').UserProfile;
  needsOnboarding: boolean;
}

export interface FoodLogCreateRequest {
  mealType: import('./food').MealType;
  inputMethod: import('./food').InputMethod;
  foodName: string;
  imageUrl?: string;
  aiCalories?: number;
  confirmedCalories: number;
  macros: import('./food').Macros;
  userConfirmed: boolean;
  servingSize?: string;
  servingCount?: number;
}

export interface FoodLogResponse {
  foodLog: import('./food').FoodLogEntry;
  rewardEarned?: number;
  newStreak?: number;
}
