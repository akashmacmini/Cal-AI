import { create } from 'zustand';

interface AuthStore {
  isOnboarding: boolean;
  onboardingData: Record<string, any>;
  setOnboardingField: (key: string, value: any) => void;
  resetOnboarding: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  isOnboarding: false,
  onboardingData: {},
  setOnboardingField: (key, value) =>
    set((state) => ({
      onboardingData: { ...state.onboardingData, [key]: value },
    })),
  resetOnboarding: () => set({ onboardingData: {} }),
}));
