import { create } from 'zustand';

interface NutritionStore {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
}

export const useNutritionStore = create<NutritionStore>((set) => ({
  selectedDate: new Date().toISOString().split('T')[0],
  setSelectedDate: (date) => set({ selectedDate: date }),
}));
