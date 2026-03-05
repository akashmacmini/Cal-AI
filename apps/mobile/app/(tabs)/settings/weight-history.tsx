import { View, Text, StyleSheet, SafeAreaView, ScrollView, TextInput, Pressable, Alert } from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { colors, spacing } from '../../../constants/theme';

export default function WeightHistoryScreen() {
  const queryClient = useQueryClient();
  const [newWeight, setNewWeight] = useState('');

  const { data: history } = useQuery({
    queryKey: ['weight-history'],
    queryFn: async () => {
      const res = await api.get('/weight/history');
      return res.data.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      await api.post('/weight', { weightKg: parseFloat(newWeight) });
    },
    onSuccess: () => {
      setNewWeight('');
      queryClient.invalidateQueries({ queryKey: ['weight-history'] });
      Alert.alert('Saved', 'Weight recorded');
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Weight History</Text>

        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            placeholder="Weight in kg"
            value={newWeight}
            onChangeText={setNewWeight}
          />
          <Pressable style={styles.addButton} onPress={() => addMutation.mutate()}>
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>

        {(history || []).map((entry: any, i: number) => (
          <View key={i} style={styles.entryRow}>
            <Text style={styles.entryDate}>{new Date(entry.recordedAt).toLocaleDateString()}</Text>
            <Text style={styles.entryWeight}>{entry.weightKg} kg</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.lg },
  addRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16 },
  addButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, borderRadius: 12, justifyContent: 'center' },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  entryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  entryDate: { fontSize: 16, color: colors.textSecondary },
  entryWeight: { fontSize: 16, fontWeight: '600', color: colors.primary },
});
