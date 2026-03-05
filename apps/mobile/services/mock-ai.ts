import type { FoodAnalysisResult } from '@calai/types';

const MOCK_RESULTS: FoodAnalysisResult[] = [
  { foodName: 'Grilled Chicken Breast', calories: 280, macros: { calories: 280, proteinG: 42, carbsG: 0, fatG: 12 }, servingSize: '6 oz', confidence: 0.92 },
  { foodName: 'Caesar Salad', calories: 350, macros: { calories: 350, proteinG: 15, carbsG: 18, fatG: 24 }, servingSize: '1 bowl', confidence: 0.87 },
  { foodName: 'Avocado Toast', calories: 320, macros: { calories: 320, proteinG: 8, carbsG: 30, fatG: 18 }, servingSize: '2 slices', confidence: 0.90 },
  { foodName: 'Protein Smoothie', calories: 280, macros: { calories: 280, proteinG: 30, carbsG: 35, fatG: 5 }, servingSize: '16 oz', confidence: 0.85 },
  { foodName: 'Pasta Bolognese', calories: 520, macros: { calories: 520, proteinG: 25, carbsG: 58, fatG: 18 }, servingSize: '1 plate', confidence: 0.88 },
  { foodName: 'Salmon with Rice', calories: 450, macros: { calories: 450, proteinG: 35, carbsG: 40, fatG: 15 }, servingSize: '1 plate', confidence: 0.91 },
  { foodName: 'Oatmeal with Berries', calories: 280, macros: { calories: 280, proteinG: 8, carbsG: 48, fatG: 6 }, servingSize: '1 bowl', confidence: 0.93 },
];

export function analyzeFood(): FoodAnalysisResult {
  return MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)];
}
