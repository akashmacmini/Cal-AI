import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { colors, spacing } from '../../../constants/theme';

export default function AppearanceScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Appearance</Text>
        <Text style={styles.info}>Light mode only for now. Dark mode coming soon.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.lg },
  info: { fontSize: 16, color: colors.textSecondary },
});
