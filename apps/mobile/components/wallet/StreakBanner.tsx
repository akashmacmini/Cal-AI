import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  currentStreak: number;
  multiplier: number;
}

export function StreakBanner({ currentStreak, multiplier }: Props) {
  if (currentStreak === 0) {
    return (
      <View style={[styles.container, styles.noStreak]}>
        <Text style={styles.text}>Log a meal today to start your streak!</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{currentStreak}-Day Streak! {multiplier}x Earn</Text>
      <Text style={styles.subtitle}>Log today to keep it going</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#FFF3E0', borderRadius: 12, padding: spacing.md, marginBottom: spacing.lg, borderWidth: 1, borderColor: '#FFE0B2' },
  noStreak: { backgroundColor: colors.surface, borderColor: colors.border },
  title: { fontSize: 16, fontWeight: '700', color: '#E65100' },
  subtitle: { fontSize: 14, color: '#F57C00', marginTop: 4 },
  text: { fontSize: 14, color: colors.textSecondary },
});
