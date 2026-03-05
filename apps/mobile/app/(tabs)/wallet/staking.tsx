import { View, Text, StyleSheet, ScrollView, SafeAreaView, TextInput, Pressable, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../../services/api';
import { useWallet } from '../../../providers/WalletProvider';
import { colors, spacing } from '../../../constants/theme';

export default function StakingScreen() {
  const queryClient = useQueryClient();
  const { balance } = useWallet();
  const [selectedPool, setSelectedPool] = useState('');
  const [amount, setAmount] = useState('');

  const { data: pools } = useQuery({
    queryKey: ['staking-pools'],
    queryFn: async () => {
      const res = await api.get('/staking/pools');
      return res.data.data;
    },
  });

  const { data: positions } = useQuery({
    queryKey: ['staking-positions'],
    queryFn: async () => {
      const res = await api.get('/staking/positions');
      return res.data.data;
    },
  });

  const stakeMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/staking/stake', { poolAddress: selectedPool, amount: parseFloat(amount) });
      return res.data;
    },
    onSuccess: () => {
      Alert.alert('Success', 'Tokens staked successfully!');
      setAmount('');
      queryClient.invalidateQueries({ queryKey: ['staking-positions'] });
    },
    onError: () => Alert.alert('Error', 'Failed to stake tokens'),
  });

  const claimMutation = useMutation({
    mutationFn: async (poolAddress: string) => {
      const res = await api.post('/staking/claim', { poolAddress });
      return res.data;
    },
    onSuccess: () => {
      Alert.alert('Success', 'Rewards claimed!');
      queryClient.invalidateQueries({ queryKey: ['staking-positions'] });
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll}>
        <Text style={styles.title}>Staking</Text>

        <Text style={styles.sectionTitle}>Available Pools</Text>
        {(pools || []).map((pool: any) => (
          <Pressable
            key={pool.address}
            style={[styles.poolCard, selectedPool === pool.address && styles.poolCardSelected]}
            onPress={() => setSelectedPool(pool.address)}
          >
            <Text style={styles.poolName}>{pool.name}</Text>
            <Text style={styles.poolApy}>APY: {pool.apy}%</Text>
            <Text style={styles.poolCommission}>Commission: {pool.commission}%</Text>
          </Pressable>
        ))}

        {selectedPool && (
          <View style={styles.stakeSection}>
            <Text style={styles.sectionTitle}>Stake Amount</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="0.00"
                value={amount}
                onChangeText={setAmount}
              />
              <Pressable style={styles.maxButton} onPress={() => setAmount(String(balance?.strk || 0))}>
                <Text style={styles.maxText}>Max</Text>
              </Pressable>
            </View>
            <Pressable
              style={[styles.stakeButton, (!amount || parseFloat(amount) <= 0) && styles.buttonDisabled]}
              disabled={!amount || parseFloat(amount) <= 0}
              onPress={() => stakeMutation.mutate()}
            >
              <Text style={styles.stakeButtonText}>Stake STRK</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>Your Positions</Text>
        {(positions || []).map((pos: any) => (
          <View key={pos.id} style={styles.positionCard}>
            <Text style={styles.positionPool}>{pos.poolName}</Text>
            <Text style={styles.positionAmount}>{pos.stakedAmount} STRK staked</Text>
            <Text style={styles.positionRewards}>+{pos.earnedRewards?.toFixed(2)} STRK earned</Text>
            <Text style={styles.positionApy}>APY: {pos.apy}%</Text>
            <Pressable style={styles.claimButton} onPress={() => claimMutation.mutate(pos.poolAddress)}>
              <Text style={styles.claimButtonText}>Claim Rewards</Text>
            </Pressable>
          </View>
        ))}
        {(!positions || positions.length === 0) && (
          <Text style={styles.emptyText}>No staking positions yet</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, paddingHorizontal: spacing.lg },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginTop: spacing.md, marginBottom: spacing.lg },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.primary, marginTop: spacing.md, marginBottom: spacing.sm },
  poolCard: { padding: spacing.md, borderRadius: 12, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm },
  poolCardSelected: { borderColor: colors.primary, backgroundColor: '#F0F0F0' },
  poolName: { fontSize: 16, fontWeight: '700', color: colors.primary },
  poolApy: { fontSize: 14, color: colors.success, marginTop: 4 },
  poolCommission: { fontSize: 13, color: colors.textMuted },
  stakeSection: { marginTop: spacing.md },
  inputRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 18 },
  maxButton: { justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: 12, backgroundColor: colors.surface },
  maxText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  stakeButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  buttonDisabled: { opacity: 0.3 },
  stakeButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  positionCard: { padding: spacing.md, borderRadius: 12, backgroundColor: colors.surface, marginBottom: spacing.sm },
  positionPool: { fontSize: 16, fontWeight: '700', color: colors.primary },
  positionAmount: { fontSize: 15, color: colors.textPrimary, marginTop: 4 },
  positionRewards: { fontSize: 14, color: colors.success, marginTop: 2 },
  positionApy: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  claimButton: { backgroundColor: colors.primary, paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: spacing.sm },
  claimButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  emptyText: { fontSize: 16, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
});
