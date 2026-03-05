import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { colors, spacing } from '../../constants/theme';
import { useState } from 'react';

const EXERCISE_TYPES = ['run', 'weights', 'cardio', 'yoga', 'other'];

export default function ExerciseLogScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [exerciseType, setExerciseType] = useState('run');
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');

  const logMutation = useMutation({
    mutationFn: async () => {
      await api.post('/exercise-logs', {
        exerciseType,
        name: name || exerciseType,
        durationMin: parseInt(duration) || 0,
        caloriesBurned: parseInt(calories) || 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nutrition-daily'] });
      router.back();
    },
    onError: () => Alert.alert('Error', 'Failed to log exercise'),
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Log Exercise</Text>
        <View style={{ width: 60 }} />
      </View>
      <ScrollView style={styles.form}>
        <Text style={styles.label}>Type</Text>
        <View style={styles.types}>
          {EXERCISE_TYPES.map((t) => (
            <Pressable key={t} style={[styles.typeChip, exerciseType === t && styles.typeChipActive]} onPress={() => setExerciseType(t)}>
              <Text style={[styles.typeText, exerciseType === t && styles.typeTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g., Morning run" />

        <Text style={styles.label}>Duration (minutes)</Text>
        <TextInput style={styles.input} value={duration} onChangeText={setDuration} keyboardType="numeric" placeholder="30" />

        <Text style={styles.label}>Calories Burned</Text>
        <TextInput style={styles.input} value={calories} onChangeText={setCalories} keyboardType="numeric" placeholder="250" />

        <Pressable style={styles.logButton} onPress={() => logMutation.mutate()}>
          <Text style={styles.logButtonText}>Log Exercise</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backText: { fontSize: 17, color: colors.primary },
  title: { fontSize: 17, fontWeight: '600', color: colors.primary },
  form: { flex: 1, paddingHorizontal: spacing.lg },
  label: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.xs },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16 },
  types: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  typeChip: { paddingVertical: 8, paddingHorizontal: spacing.md, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  typeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  typeTextActive: { color: '#fff' },
  logButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.xxl },
  logButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
