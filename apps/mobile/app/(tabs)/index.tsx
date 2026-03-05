import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useAuth } from '../../providers/AuthProvider';
import { useWallet } from '../../providers/WalletProvider';
import { useNutritionStore } from '../../store/nutrition';
import { colors, spacing } from '../../constants/theme';
import { DaySelector } from '../../components/dashboard/DaySelector';
import { MacroCards } from '../../components/dashboard/MacroCards';
import { RecentMeals } from '../../components/dashboard/RecentMeals';
import { TokenBalanceMini } from '../../components/dashboard/TokenBalanceMini';
import { StreakIndicator } from '../../components/dashboard/StreakIndicator';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { balance } = useWallet();
  const { selectedDate, setSelectedDate } = useNutritionStore();

  const { data: nutrition } = useQuery({
    queryKey: ['nutrition-daily', selectedDate],
    queryFn: async () => {
      const res = await api.get(`/nutrition/daily?date=${selectedDate}`);
      return res.data.data;
    },
  });

  const { data: foodLogs } = useQuery({
    queryKey: ['food-logs', selectedDate],
    queryFn: async () => {
      const res = await api.get(`/food-logs?date=${selectedDate}`);
      return res.data.data;
    },
  });

  const { data: streak } = useQuery({
    queryKey: ['streak'],
    queryFn: async () => {
      const res = await api.get('/rewards/streak');
      return res.data.data;
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.logo}>Cal AI</Text>
          </View>
          <StreakIndicator streak={streak?.currentStreak || 0} />
        </View>

        <DaySelector selectedDate={selectedDate} onSelect={setSelectedDate} />

        <View style={styles.cardsRow}>
          <TokenBalanceMini balance={balance?.strk || 0} />
          <MacroCards nutrition={nutrition} />
        </View>

        <RecentMeals logs={foodLogs || []} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, paddingHorizontal: spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  logo: { fontSize: 24, fontWeight: '800', color: colors.primary },
  cardsRow: { gap: spacing.sm, marginBottom: spacing.lg },
});
