import { create } from 'zustand';

interface RewardsStore {
  lastRewardAmount: number | null;
  showRewardToast: boolean;
  setRewardEarned: (amount: number) => void;
  hideRewardToast: () => void;
}

export const useRewardsStore = create<RewardsStore>((set) => ({
  lastRewardAmount: null,
  showRewardToast: false,
  setRewardEarned: (amount) => set({ lastRewardAmount: amount, showRewardToast: true }),
  hideRewardToast: () => set({ showRewardToast: false }),
}));
