import { View, Text, StyleSheet, RefreshControl, FlatList } from 'react-native';
import { RewardActivityItem } from './RewardActivityItem';
import { colors, spacing } from '../../constants/theme';
import { useState, useCallback } from 'react';

interface Props {
  activities: any[];
  onRefresh: () => void;
}

export function RewardActivityList({ activities, onRefresh }: Props) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 1000);
  }, [onRefresh]);

  if (activities.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No rewards yet. Log a meal to start earning!</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={activities}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <RewardActivityItem activity={item} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      scrollEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  empty: { paddingVertical: spacing.xl, alignItems: 'center' },
  emptyText: { fontSize: 14, color: colors.textMuted },
});
