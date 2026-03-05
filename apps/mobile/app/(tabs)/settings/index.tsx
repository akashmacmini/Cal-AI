import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../providers/AuthProvider';
import { colors, spacing } from '../../../constants/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const menuItems = [
    { label: 'Profile', route: '/(tabs)/settings/profile' },
    { label: 'Nutrition Goals', route: '/(tabs)/settings/nutrition-goals' },
    { label: 'Weight History', route: '/(tabs)/settings/weight-history' },
    { label: 'Appearance', route: '/(tabs)/settings/appearance' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user?.displayName || user?.email || 'U')[0].toUpperCase()}</Text>
          </View>
          <Text style={styles.userName}>{user?.displayName || user?.email || 'User'}</Text>
          <Text style={styles.userTier}>{user?.subscriptionTier || 'FREE'}</Text>
        </View>

        <View style={styles.menu}>
          {menuItems.map((item) => (
            <Pressable key={item.label} style={styles.menuItem} onPress={() => router.push(item.route as any)}>
              <Text style={styles.menuItemText}>{item.label}</Text>
              <Text style={styles.chevron}>{'>'}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={styles.logoutButton}
          onPress={() => Alert.alert('Logout', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
          ])}
        >
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, paddingHorizontal: spacing.lg },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginTop: spacing.md, marginBottom: spacing.lg },
  profileCard: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm },
  avatarText: { fontSize: 32, fontWeight: '700', color: colors.primary },
  userName: { fontSize: 20, fontWeight: '700', color: colors.primary },
  userTier: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  menu: { backgroundColor: colors.surface, borderRadius: 12, overflow: 'hidden', marginBottom: spacing.xl },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuItemText: { fontSize: 16, color: colors.primary },
  chevron: { fontSize: 16, color: colors.textMuted },
  logoutButton: { paddingVertical: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.error, alignItems: 'center' },
  logoutText: { fontSize: 17, fontWeight: '600', color: colors.error },
});
