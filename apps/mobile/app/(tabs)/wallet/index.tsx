import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { useWallet } from '../../../providers/WalletProvider';
import { colors, spacing } from '../../../constants/theme';
import { truncateAddress, formatStrk } from '@calai/utils';
import { WalletBalanceHeader } from '../../../components/wallet/WalletBalanceHeader';
import { WalletActionButtons } from '../../../components/wallet/WalletActionButtons';
import { StreakBanner } from '../../../components/wallet/StreakBanner';
import { StakingPositionCard } from '../../../components/wallet/StakingPositionCard';
import { RewardActivityList } from '../../../components/wallet/RewardActivityList';
import * as Clipboard from 'expo-clipboard';

export default function WalletScreen() {
  const router = useRouter();
  const { balance, address } = useWallet();

  const { data: streak } = useQuery({
    queryKey: ['streak'],
    queryFn: async () => {
      const res = await api.get('/rewards/streak');
      return res.data.data;
    },
  });

  const { data: stakingPositions } = useQuery({
    queryKey: ['staking-positions'],
    queryFn: async () => {
      const res = await api.get('/staking/positions');
      return res.data.data;
    },
  });

  const { data: activity, refetch: refetchActivity } = useQuery({
    queryKey: ['wallet-activity'],
    queryFn: async () => {
      const res = await api.get('/wallet/activity');
      return res.data.data;
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Cal AI Wallet</Text>

        <WalletBalanceHeader
          strk={balance?.strk || 0}
          usd={balance?.usd || 0}
          address={address || ''}
        />

        <WalletActionButtons
          onStake={() => router.push('/(tabs)/wallet/staking')}
          onSend={() => router.push('/(tabs)/wallet/send')}
          onEarnings={() => router.push('/(tabs)/wallet/earnings')}
        />

        <StreakBanner
          currentStreak={streak?.currentStreak || 0}
          multiplier={streak?.multiplier || 1}
        />

        {stakingPositions && stakingPositions.length > 0 && (
          <StakingPositionCard
            position={stakingPositions[0]}
            onManage={() => router.push('/(tabs)/wallet/staking')}
          />
        )}

        <Text style={styles.sectionTitle}>Reward Activity</Text>
        <RewardActivityList activities={activity || []} onRefresh={refetchActivity} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, paddingHorizontal: spacing.lg },
  title: { fontSize: 20, fontWeight: '700', color: colors.primary, textAlign: 'center', marginTop: spacing.md, marginBottom: spacing.lg },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.primary, marginTop: spacing.lg, marginBottom: spacing.md },
});
