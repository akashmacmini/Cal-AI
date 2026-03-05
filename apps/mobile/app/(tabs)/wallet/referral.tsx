import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable, Share } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { colors, spacing } from '../../../constants/theme';
import * as Clipboard from 'expo-clipboard';

export default function ReferralScreen() {
  const { data: stats } = useQuery({
    queryKey: ['referral-stats'],
    queryFn: async () => {
      const res = await api.get('/referrals/stats');
      return res.data.data;
    },
  });

  const { data: friends } = useQuery({
    queryKey: ['referral-friends'],
    queryFn: async () => {
      const res = await api.get('/referrals/friends');
      return res.data.data;
    },
  });

  async function handleShare() {
    await Share.share({
      message: `Join Cal AI and earn STRK tokens for logging meals! Use my code: ${stats?.code}`,
    });
  }

  async function handleCopy() {
    if (stats?.code) {
      await Clipboard.setStringAsync(stats.code);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll}>
        <Text style={styles.title}>Refer & Earn</Text>

        <View style={styles.codeCard}>
          <Text style={styles.codeLabel}>Your Referral Code</Text>
          <Text style={styles.code}>{stats?.code || '...'}</Text>
          <View style={styles.codeActions}>
            <Pressable style={styles.copyButton} onPress={handleCopy}>
              <Text style={styles.copyButtonText}>Copy</Text>
            </Pressable>
            <Pressable style={styles.shareButton} onPress={handleShare}>
              <Text style={styles.shareButtonText}>Share</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats?.totalReferred || 0}</Text>
            <Text style={styles.statLabel}>Friends</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats?.totalEarned?.toFixed(1) || '0'}</Text>
            <Text style={styles.statLabel}>STRK Earned</Text>
          </View>
        </View>

        <View style={styles.howTo}>
          <Text style={styles.howToTitle}>How to earn</Text>
          <Text style={styles.howToStep}>1. Share your code with friends</Text>
          <Text style={styles.howToStep}>2. Friend signs up with your code</Text>
          <Text style={styles.howToStep}>3. Friend logs their first meal</Text>
          <Text style={styles.howToStep}>4. You earn 10 STRK, they earn 5 STRK!</Text>
        </View>

        <Text style={styles.sectionTitle}>Referred Friends</Text>
        {(friends || []).map((f: any, i: number) => (
          <View key={i} style={styles.friendRow}>
            <Text style={styles.friendName}>{f.displayName}</Text>
            <Text style={styles.friendDate}>{new Date(f.joinedAt).toLocaleDateString()}</Text>
          </View>
        ))}
        {(!friends || friends.length === 0) && (
          <Text style={styles.emptyText}>No referrals yet. Share your code!</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, paddingHorizontal: spacing.lg },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginTop: spacing.md, marginBottom: spacing.lg },
  codeCard: { backgroundColor: colors.surface, borderRadius: 16, padding: spacing.xl, alignItems: 'center', marginBottom: spacing.lg },
  codeLabel: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  code: { fontSize: 32, fontWeight: '800', color: colors.primary, letterSpacing: 4, marginBottom: spacing.md },
  codeActions: { flexDirection: 'row', gap: spacing.sm },
  copyButton: { paddingVertical: 10, paddingHorizontal: spacing.lg, borderRadius: 8, borderWidth: 1, borderColor: colors.border },
  copyButtonText: { fontSize: 15, fontWeight: '600', color: colors.primary },
  shareButton: { paddingVertical: 10, paddingHorizontal: spacing.lg, borderRadius: 8, backgroundColor: colors.primary },
  shareButtonText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  statItem: { flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: colors.primary },
  statLabel: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  howTo: { backgroundColor: '#F0FFF4', borderRadius: 12, padding: spacing.lg, marginBottom: spacing.lg, borderWidth: 1, borderColor: '#C6F6D5' },
  howToTitle: { fontSize: 16, fontWeight: '700', color: colors.success, marginBottom: spacing.sm },
  howToStep: { fontSize: 14, color: colors.textPrimary, lineHeight: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  friendRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  friendName: { fontSize: 16, color: colors.textPrimary },
  friendDate: { fontSize: 14, color: colors.textMuted },
  emptyText: { fontSize: 16, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
});
