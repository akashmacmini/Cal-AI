import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../../services/api';
import { colors, spacing } from '../../../constants/theme';

export default function EarningsScreen() {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const { data: earnings } = useQuery({
    queryKey: ['earnings', period],
    queryFn: async () => {
      const res = await api.get(`/rewards/earnings?period=${period}`);
      return res.data.data;
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll}>
        <Text style={styles.title}>Earnings</Text>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Earned</Text>
          <Text style={styles.totalValue}>{earnings?.total?.toFixed(2) || '0.00'} STRK</Text>
        </View>

        <View style={styles.periodTabs}>
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <Pressable key={p} style={[styles.periodTab, period === p && styles.periodTabActive]} onPress={() => setPeriod(p)}>
              <Text style={[styles.periodTabText, period === p && styles.periodTabTextActive]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.chart}>
          {(earnings?.data || []).slice(-7).map((d: any, i: number) => (
            <View key={i} style={styles.chartBar}>
              <View style={[styles.bar, { height: Math.max(4, (d.amount / Math.max(...(earnings?.data || [{ amount: 1 }]).map((x: any) => x.amount))) * 80) }]} />
              <Text style={styles.chartLabel}>{d.date?.slice(-2)}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Breakdown</Text>
        <View style={styles.breakdown}>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Meal Logs</Text>
            <Text style={styles.breakdownValue}>{earnings?.breakdown?.mealLogs?.toFixed(2) || '0'} STRK</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Streak Bonuses</Text>
            <Text style={styles.breakdownValue}>{earnings?.breakdown?.streakBonuses?.toFixed(2) || '0'} STRK</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Daily Completion</Text>
            <Text style={styles.breakdownValue}>{earnings?.breakdown?.dailyCompletion?.toFixed(2) || '0'} STRK</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Referrals</Text>
            <Text style={styles.breakdownValue}>{earnings?.breakdown?.referrals?.toFixed(2) || '0'} STRK</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Challenges</Text>
            <Text style={styles.breakdownValue}>{earnings?.breakdown?.challenges?.toFixed(2) || '0'} STRK</Text>
          </View>
        </View>

        <Pressable style={styles.shareButton}>
          <Text style={styles.shareButtonText}>Share Earnings Card</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, paddingHorizontal: spacing.lg },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginTop: spacing.md, marginBottom: spacing.lg },
  totalCard: { backgroundColor: colors.surface, borderRadius: 16, padding: spacing.xl, alignItems: 'center', marginBottom: spacing.lg },
  totalLabel: { fontSize: 14, color: colors.textMuted },
  totalValue: { fontSize: 36, fontWeight: '800', color: colors.primary, marginTop: spacing.sm },
  periodTabs: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 12, padding: 4, marginBottom: spacing.lg },
  periodTab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  periodTabActive: { backgroundColor: colors.primary },
  periodTabText: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  periodTabTextActive: { color: '#fff' },
  chart: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 100, marginBottom: spacing.lg },
  chartBar: { alignItems: 'center' },
  bar: { width: 20, backgroundColor: colors.accent, borderRadius: 4, minHeight: 4 },
  chartLabel: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  breakdown: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, marginBottom: spacing.lg },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  breakdownLabel: { fontSize: 15, color: colors.textSecondary },
  breakdownValue: { fontSize: 15, fontWeight: '600', color: colors.primary },
  shareButton: { backgroundColor: colors.accent, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginBottom: spacing.xxl },
  shareButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
