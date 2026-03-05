import { View, Text, StyleSheet, SafeAreaView, TextInput, Pressable, Alert } from 'react-native';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { useWallet } from '../../../providers/WalletProvider';
import { colors, spacing } from '../../../constants/theme';

export default function SendScreen() {
  const { balance, refetch } = useWallet();
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');

  const sendMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/wallet/send', { toAddress, amount: parseFloat(amount) });
      return res.data;
    },
    onSuccess: () => {
      Alert.alert('Success', 'STRK sent successfully!');
      setToAddress('');
      setAmount('');
      refetch();
    },
    onError: () => Alert.alert('Error', 'Failed to send tokens'),
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Send STRK</Text>
        <Text style={styles.balance}>Available: {balance?.strk?.toFixed(2) || '0.00'} STRK</Text>

        <Text style={styles.label}>Recipient Address</Text>
        <TextInput
          style={styles.input}
          placeholder="0x..."
          value={toAddress}
          onChangeText={setToAddress}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
        />

        <Pressable
          style={[styles.sendButton, (!toAddress || !amount) && styles.buttonDisabled]}
          disabled={!toAddress || !amount}
          onPress={() => sendMutation.mutate()}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.sm },
  balance: { fontSize: 16, color: colors.textSecondary, marginBottom: spacing.xl },
  label: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16, marginBottom: spacing.md },
  sendButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: spacing.md },
  buttonDisabled: { opacity: 0.3 },
  sendButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
