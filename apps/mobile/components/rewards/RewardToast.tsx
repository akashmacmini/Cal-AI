import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useRewardsStore } from '../../store/rewards';
import { colors, spacing } from '../../constants/theme';

const { width } = Dimensions.get('window');

export function RewardToast() {
  const { showRewardToast, lastRewardAmount, hideRewardToast } = useRewardsStore();
  const translateY = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    if (showRewardToast) {
      Animated.sequence([
        Animated.spring(translateY, { toValue: 60, useNativeDriver: true }),
        Animated.delay(2500),
        Animated.timing(translateY, { toValue: -100, duration: 300, useNativeDriver: true }),
      ]).start(() => hideRewardToast());
    }
  }, [showRewardToast]);

  if (!showRewardToast) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
      <Text style={styles.icon}>S</Text>
      <Text style={styles.text}>You earned {lastRewardAmount?.toFixed(1)} STRK!</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 9999,
  },
  icon: { fontSize: 20, fontWeight: '800', color: colors.strkGold },
  text: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
