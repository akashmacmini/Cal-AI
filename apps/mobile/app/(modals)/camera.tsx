import { View, Text, StyleSheet, Pressable, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing } from '../../constants/theme';

export default function CameraScreen() {
  const router = useRouter();

  function handleCapture() {
    // In production: take photo with expo-camera, send to /food-logs/analyze
    // For now: navigate to food result with mock data
    router.replace({
      pathname: '/(modals)/food-result',
      params: {
        foodName: 'Grilled Chicken Breast',
        calories: '280',
        proteinG: '42',
        carbsG: '0',
        fatG: '12',
        servingSize: '6 oz',
        confidence: '0.92',
        inputMethod: 'photo',
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.closeText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Scan Food</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.cameraPreview}>
        <Text style={styles.placeholderText}>Camera Preview</Text>
        <Text style={styles.placeholderSubtext}>Point at your food</Text>
      </View>

      <View style={styles.controls}>
        <Pressable style={styles.captureButton} onPress={handleCapture}>
          <View style={styles.captureInner} />
        </Pressable>
      </View>

      <View style={styles.altActions}>
        <Pressable style={styles.altButton} onPress={() => router.replace('/(modals)/manual-entry')}>
          <Text style={styles.altButtonText}>Manual Entry</Text>
        </Pressable>
        <Pressable style={styles.altButton} onPress={() => router.replace('/(modals)/text-search')}>
          <Text style={styles.altButtonText}>Search Food</Text>
        </Pressable>
        <Pressable style={styles.altButton} onPress={() => router.replace('/(modals)/barcode-scan')}>
          <Text style={styles.altButtonText}>Barcode</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  closeText: { color: '#fff', fontSize: 17 },
  title: { color: '#fff', fontSize: 17, fontWeight: '600' },
  cameraPreview: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a1a', margin: spacing.lg, borderRadius: 16 },
  placeholderText: { color: '#666', fontSize: 20, fontWeight: '600' },
  placeholderSubtext: { color: '#444', fontSize: 14, marginTop: spacing.sm },
  controls: { alignItems: 'center', paddingVertical: spacing.lg },
  captureButton: { width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff' },
  altActions: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, paddingBottom: spacing.xl },
  altButton: { paddingVertical: 10, paddingHorizontal: spacing.md, borderRadius: 20, backgroundColor: '#333' },
  altButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
