import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing } from '../../constants/theme';

export default function VoiceInputScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Voice Input</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.content}>
        <View style={styles.micButton}>
          <Text style={styles.micIcon}>M</Text>
        </View>
        <Text style={styles.instruction}>Tap to speak</Text>
        <Text style={styles.example}>"I had a grilled chicken salad for lunch"</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backText: { fontSize: 17, color: colors.primary },
  title: { fontSize: 17, fontWeight: '600', color: colors.primary },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  micButton: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg },
  micIcon: { fontSize: 40, color: '#fff', fontWeight: '700' },
  instruction: { fontSize: 20, fontWeight: '700', color: colors.primary },
  example: { fontSize: 14, color: colors.textMuted, marginTop: spacing.sm, fontStyle: 'italic' },
});
