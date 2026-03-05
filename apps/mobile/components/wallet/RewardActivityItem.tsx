import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  activity: {
    type: string;
    amount: number;
    multiplier: number;
    createdAt: string;
    foodLog?: { foodName: string; inputMethod: string } | null;
  };
}

const TYPE_CONFIG: Record<string, { icon: string; label: string }> = {
  MEAL_LOG: { icon: 'P', label: 'Photo log' },
  CONFIRMED_ESTIMATE: { icon: 'C', label: 'Confirmed estimate bonus' },
  DAILY_COMPLETION: { icon: 'T', label: 'Daily completion bonus' },
  STREAK_BONUS: { icon: '*', label: 'Streak bonus' },
  REFERRAL_BONUS: { icon: 'R', label: 'Referral bonus' },
  CHALLENGE_REWARD: { icon: '!', label: 'Challenge reward' },
};

export function RewardActivityItem({ activity }: Props) {
  const config = TYPE_CONFIG[activity.type] || { icon: '?', label: activity.type };
  const time = new Date(activity.createdAt);
  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={styles.container}>
      <View style={styles.iconBadge}>
        <Text style={styles.icon}>{config.icon}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.label}>{config.label}{activity.foodLog ? `: ${activity.foodLog.foodName}` : ''}</Text>
        <Text style={styles.detail}>
          +{activity.amount.toFixed(1)} STRK{activity.multiplier > 1 ? ` (x${activity.multiplier} streak)` : ''}
        </Text>
      </View>
      <Text style={styles.time}>{timeStr}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  iconBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm },
  icon: { fontSize: 16, fontWeight: '700', color: colors.accent },
  info: { flex: 1 },
  label: { fontSize: 14, fontWeight: '600', color: colors.primary },
  detail: { fontSize: 13, color: colors.success, marginTop: 2 },
  time: { fontSize: 12, color: colors.textMuted },
});
