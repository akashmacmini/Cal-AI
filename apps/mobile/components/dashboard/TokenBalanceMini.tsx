import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  balance: number;
}

export function TokenBalanceMini({ balance }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>S</Text>
      <Text style={styles.amount}>{balance.toFixed(1)} STRK</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8F0',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: '#FFE0C0',
  },
  icon: { fontSize: 18, fontWeight: '800', color: colors.strkGold },
  amount: { fontSize: 15, fontWeight: '700', color: colors.strkGold },
});
