import { View, Text, StyleSheet, Pressable, SafeAreaView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { colors, spacing } from '../../constants/theme';
import { useState } from 'react';

export default function FoodLibraryScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<'all' | 'custom'>('all');

  const { data: customFoods } = useQuery({
    queryKey: ['custom-foods'],
    queryFn: async () => {
      const res = await api.get('/foods/custom');
      return res.data.data;
    },
    enabled: tab === 'custom',
  });

  const defaultFoods = [
    { name: 'Chicken Breast', calories: 165, servingSize: '100g' },
    { name: 'Brown Rice', calories: 216, servingSize: '1 cup' },
    { name: 'Banana', calories: 105, servingSize: '1 medium' },
    { name: 'Egg', calories: 72, servingSize: '1 large' },
    { name: 'Greek Yogurt', calories: 100, servingSize: '170g' },
    { name: 'Salmon', calories: 208, servingSize: '100g' },
  ];

  const foods = tab === 'custom' ? (customFoods || []) : defaultFoods;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Food Library</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.tabs}>
        <Pressable style={[styles.tab, tab === 'all' && styles.tabActive]} onPress={() => setTab('all')}>
          <Text style={[styles.tabText, tab === 'all' && styles.tabTextActive]}>All</Text>
        </Pressable>
        <Pressable style={[styles.tab, tab === 'custom' && styles.tabActive]} onPress={() => setTab('custom')}>
          <Text style={[styles.tabText, tab === 'custom' && styles.tabTextActive]}>My Foods</Text>
        </Pressable>
      </View>

      <FlatList
        data={foods}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <Pressable style={styles.foodRow}>
            <Text style={styles.foodName}>{item.name}</Text>
            <Text style={styles.foodCal}>{item.calories} cal - {item.servingSize}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backText: { fontSize: 17, color: colors.primary },
  title: { fontSize: 17, fontWeight: '600', color: colors.primary },
  tabs: { flexDirection: 'row', paddingHorizontal: spacing.lg, marginBottom: spacing.md, gap: spacing.sm },
  tab: { paddingVertical: 8, paddingHorizontal: spacing.md, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  tabTextActive: { color: '#fff' },
  foodRow: { paddingVertical: 14, paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  foodName: { fontSize: 16, fontWeight: '600', color: colors.primary },
  foodCal: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
});
