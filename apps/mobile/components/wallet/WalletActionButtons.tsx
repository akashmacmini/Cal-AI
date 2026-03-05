import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  onStake: () => void;
  onSend: () => void;
  onEarnings: () => void;
}

export function WalletActionButtons({ onStake, onSend, onEarnings }: Props) {
  const buttons = [
    { label: 'Stake', icon: 'S', onPress: onStake },
    { label: 'Send', icon: '^', onPress: onSend },
    { label: 'Earnings', icon: '$', onPress: onEarnings },
  ];

  return (
    <View style={styles.container}>
      {buttons.map((btn) => (
        <Pressable key={btn.label} style={styles.button} onPress={btn.onPress}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>{btn.icon}</Text>
          </View>
          <Text style={styles.label}>{btn.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xl, marginBottom: spacing.lg },
  button: { alignItems: 'center' },
  iconCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.xs },
  icon: { fontSize: 20, color: '#fff', fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', color: colors.primary },
});
