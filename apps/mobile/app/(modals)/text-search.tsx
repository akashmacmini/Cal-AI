import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { colors, spacing } from '../../constants/theme';
import { useState } from 'react';

export default function TextSearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const { data: results } = useQuery({
    queryKey: ['food-search', query],
    queryFn: async () => {
      if (query.length < 2) return [];
      const res = await api.get(`/foods/search?q=${query}`);
      return res.data.data;
    },
    enabled: query.length >= 2,
  });

  function selectFood(food: any) {
    router.replace({
      pathname: '/(modals)/food-result',
      params: {
        foodName: food.name,
        calories: String(food.calories),
        proteinG: String(food.proteinG),
        carbsG: String(food.carbsG),
        fatG: String(food.fatG),
        servingSize: food.servingSize,
        confidence: '1.0',
        inputMethod: 'search',
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Search Food</Text>
        <View style={{ width: 60 }} />
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search for a food..."
        value={query}
        onChangeText={setQuery}
        autoFocus
      />

      <FlatList
        data={results || []}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <Pressable style={styles.resultRow} onPress={() => selectFood(item)}>
            <View>
              <Text style={styles.resultName}>{item.name}</Text>
              <Text style={styles.resultMeta}>{item.calories} cal - {item.servingSize}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          query.length >= 2 ? <Text style={styles.empty}>No results found</Text> : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backText: { fontSize: 17, color: colors.primary },
  title: { fontSize: 17, fontWeight: '600', color: colors.primary },
  searchInput: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16, marginHorizontal: spacing.lg, marginBottom: spacing.md },
  resultRow: { paddingVertical: 14, paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  resultName: { fontSize: 16, fontWeight: '600', color: colors.primary },
  resultMeta: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.textMuted, paddingVertical: spacing.xl },
});
