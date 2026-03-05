import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { colors, spacing } from '../../constants/theme';

export default function ProgressScreen() {
  const { data: weekly } = useQuery({
    queryKey: ['nutrition-weekly'],
    queryFn: async () => {
      const res = await api.get('/nutrition/weekly');
      return res.data.data;
    },
  });

  const { data: healthScore } = useQuery({
    queryKey: ['health-score'],
    queryFn: async () => {
      const res = await api.get('/nutrition/health-score');
      return res.data.data;
    },
  });

  const { data: weightHistory } = useQuery({
    queryKey: ['weight-history'],
    queryFn: async () => {
      const res = await api.get('/weight/history');
      return res.data.data;
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress</Text>

        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Health Score</Text>
          <Text style={styles.scoreValue}>{healthScore?.score || 0}</Text>
          <Text style={styles.scoreMax}>/100</Text>
        </View>

        <Text style={styles.sectionTitle}>Weekly Calories</Text>
        <View style={styles.weeklyChart}>
          {(weekly || []).map((day: any, i: number) => (
            <View key={i} style={styles.dayBar}>
              <View style={[styles.bar, { height: Math.max(4, (day.calories / 2500) * 100) }]} />
              <Text style={styles.dayLabel}>{day.date?.slice(-2)}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Weight History</Text>
        {(weightHistory || []).slice(0, 5).map((entry: any, i: number) => (
          <View key={i} style={styles.weightRow}>
            <Text style={styles.weightDate}>{new Date(entry.recordedAt).toLocaleDateString()}</Text>
            <Text style={styles.weightValue}>{entry.weightKg} kg</Text>
          </View>
        ))}
        {(!weightHistory || weightHistory.length === 0) && (
          <Text style={styles.emptyText}>No weight entries yet. Start tracking!</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, paddingHorizontal: spacing.lg },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginTop: spacing.md, marginBottom: spacing.lg },
  scoreCard: { backgroundColor: colors.surface, borderRadius: 16, padding: spacing.xl, alignItems: 'center', marginBottom: spacing.lg },
  scoreLabel: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  scoreValue: { fontSize: 64, fontWeight: '800', color: colors.primary },
  scoreMax: { fontSize: 20, color: colors.textMuted },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.primary, marginBottom: spacing.md, marginTop: spacing.md },
  weeklyChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, marginBottom: spacing.lg },
  dayBar: { alignItems: 'center', flex: 1 },
  bar: { width: 24, backgroundColor: colors.primary, borderRadius: 4, minHeight: 4 },
  dayLabel: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  weightRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  weightDate: { fontSize: 16, color: colors.textSecondary },
  weightValue: { fontSize: 16, fontWeight: '600', color: colors.primary },
  emptyText: { fontSize: 16, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
});
