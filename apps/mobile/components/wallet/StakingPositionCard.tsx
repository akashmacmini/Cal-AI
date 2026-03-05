import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  position: {
    poolName: string;
    stakedAmount: number;
    earnedRewards?: number;
    apy?: number;
  };
  onManage: () => void;
}

export function StakingPositionCard({ position, onManage }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Staking Position</Text>
      <Text style={styles.amount}>{position.stakedAmount.toFixed(2)} STRK staked</Text>
      <Text style={styles.rewards}>+{(position.earnedRewards || 0).toFixed(2)} STRK rewards earned</Text>
      <Text style={styles.pool}>Pool: {position.poolName}</Text>
      {position.apy && <Text style={styles.apy}>APY: ~{position.apy.toFixed(1)}%</Text>}
      <Pressable style={styles.manageButton} onPress={onManage}>
        <Text style={styles.manageText}>Manage Stake</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, marginBottom: spacing.md },
  title: { fontSize: 14, fontWeight: '600', color: colors.textMuted, marginBottom: spacing.sm },
  amount: { fontSize: 18, fontWeight: '700', color: colors.primary },
  rewards: { fontSize: 14, color: colors.success, marginTop: 4 },
  pool: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  apy: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  manageButton: { marginTop: spacing.sm, alignSelf: 'flex-end' },
  manageText: { fontSize: 14, fontWeight: '600', color: colors.primary },
});
