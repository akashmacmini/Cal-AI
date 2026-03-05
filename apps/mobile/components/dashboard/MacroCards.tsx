import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  nutrition: {
    consumed: { calories: number; proteinG: number; carbsG: number; fatG: number };
    goals: { calories: number; proteinG: number; carbsG: number; fatG: number };
    remaining: { calories: number; proteinG: number; carbsG: number; fatG: number };
  } | undefined;
}

export function MacroCards({ nutrition }: Props) {
  const consumed = nutrition?.consumed || { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const goals = nutrition?.goals || { calories: 2000, proteinG: 150, carbsG: 200, fatG: 67 };

  const macros = [
    { label: 'Calories', value: consumed.calories, goal: goals.calories, unit: 'kcal', color: '#FF6B35' },
    { label: 'Protein', value: consumed.proteinG, goal: goals.proteinG, unit: 'g', color: '#4ECDC4' },
    { label: 'Carbs', value: consumed.carbsG, goal: goals.carbsG, unit: 'g', color: '#FFD93D' },
    { label: 'Fat', value: consumed.fatG, goal: goals.fatG, unit: 'g', color: '#FF6B6B' },
  ];

  return (
    <View style={styles.container}>
      {macros.map((m) => {
        const pct = Math.min(100, Math.round((m.value / m.goal) * 100));
        return (
          <View key={m.label} style={styles.card}>
            <Text style={styles.label}>{m.label}</Text>
            <Text style={styles.value}>{Math.round(m.value)}</Text>
            <Text style={styles.goal}>/ {m.goal} {m.unit}</Text>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: m.color }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, width: '48%' as any },
  label: { fontSize: 12, color: colors.textMuted, marginBottom: 2 },
  value: { fontSize: 24, fontWeight: '800', color: colors.primary },
  goal: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.sm },
  progressBg: { height: 4, backgroundColor: colors.border, borderRadius: 2 },
  progressFill: { height: 4, borderRadius: 2 },
});
