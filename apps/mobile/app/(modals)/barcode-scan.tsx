import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../services/api';
import { colors, spacing } from '../../constants/theme';
import { useState } from 'react';

export default function BarcodeScanScreen() {
  const router = useRouter();
  const [barcode, setBarcode] = useState('');

  async function handleLookup() {
    try {
      const res = await api.get(`/foods/barcode/${barcode}`);
      const food = res.data.data;
      router.replace({
        pathname: '/(modals)/food-result',
        params: {
          foodName: food.name,
          calories: String(food.calories),
          proteinG: String(food.proteinG),
          carbsG: String(food.carbsG),
          fatG: String(food.fatG),
          servingSize: food.servingSize,
          confidence: '1.0',
          inputMethod: 'barcode',
        },
      });
    } catch {
      Alert.alert('Not Found', 'Product not found. Try manual entry.');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Scan Barcode</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.scanArea}>
          <Text style={styles.placeholderText}>Camera barcode scanner</Text>
          <Text style={styles.placeholderSub}>Point at barcode on food packaging</Text>
        </View>

        <Text style={styles.orText}>Or enter manually:</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Enter barcode number"
            value={barcode}
            onChangeText={setBarcode}
            keyboardType="numeric"
          />
          <Pressable style={styles.lookupButton} onPress={handleLookup}>
            <Text style={styles.lookupText}>Look up</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backText: { fontSize: 17, color: colors.primary },
  title: { fontSize: 17, fontWeight: '600', color: colors.primary },
  content: { flex: 1, paddingHorizontal: spacing.lg },
  scanArea: { height: 250, backgroundColor: colors.surface, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginVertical: spacing.lg },
  placeholderText: { fontSize: 18, color: colors.textMuted, fontWeight: '600' },
  placeholderSub: { fontSize: 14, color: colors.textMuted, marginTop: spacing.sm },
  orText: { fontSize: 16, color: colors.textSecondary, textAlign: 'center', marginVertical: spacing.md },
  inputRow: { flexDirection: 'row', gap: spacing.sm },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16 },
  lookupButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, borderRadius: 12, justifyContent: 'center' },
  lookupText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
