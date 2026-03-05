import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  streak: number;
}

export function StreakIndicator({ streak }: Props) {
  if (streak === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.flame}>*</Text>
      <Text style={styles.count}>{streak}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  flame: { fontSize: 20, color: colors.streakFlame },
  count: { fontSize: 18, fontWeight: '800', color: colors.streakFlame },
});
