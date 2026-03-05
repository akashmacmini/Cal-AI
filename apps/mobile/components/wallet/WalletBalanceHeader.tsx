import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import { truncateAddress } from '@calai/utils';

interface Props {
  strk: number;
  usd: number;
  address: string;
}

export function WalletBalanceHeader({ strk, usd, address }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.balance}>{strk.toFixed(2)} STRK</Text>
      <Text style={styles.usd}>= ${usd.toFixed(2)}</Text>
      {address ? (
        <Pressable>
          <Text style={styles.address}>{truncateAddress(address)}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginBottom: spacing.lg },
  balance: { fontSize: 36, fontWeight: '800', color: colors.primary },
  usd: { fontSize: 16, color: colors.textMuted, marginTop: 4 },
  address: { fontSize: 13, color: colors.textMuted, marginTop: spacing.sm, fontFamily: 'monospace' },
});
