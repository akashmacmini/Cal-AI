import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface FoodLog {
  id: string;
  foodName: string;
  confirmedCalories: number;
  mealType: string;
  inputMethod: string;
  createdAt: string;
}

interface Props {
  logs: FoodLog[];
}

const MEAL_ICONS: Record<string, string> = {
  breakfast: 'AM',
  lunch: 'PM',
  dinner: 'EVE',
  snack: 'SNK',
};

export function RecentMeals({ logs }: Props) {
  if (logs.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No meals logged today</Text>
        <Text style={styles.emptySubtitle}>Tap + to log your first meal and earn STRK!</Text>
      </View>
    );
  }

  return (
    <View>
      <Text style={styles.sectionTitle}>Recently uploaded</Text>
      {logs.map((log) => (
        <View key={log.id} style={styles.row}>
          <View style={styles.iconBadge}>
            <Text style={styles.iconText}>{MEAL_ICONS[log.mealType] || 'ML'}</Text>
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{log.foodName}</Text>
            <Text style={styles.meta}>{log.mealType} - {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
          <Text style={styles.calories}>{log.confirmedCalories} cal</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  iconBadge: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  iconText: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.primary },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  calories: { fontSize: 16, fontWeight: '700', color: colors.primary },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.primary, marginBottom: spacing.sm },
  emptySubtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
});
