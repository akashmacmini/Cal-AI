import { View, Text, StyleSheet, SafeAreaView, TextInput, Pressable, Alert } from 'react-native';
import { useState } from 'react';
import { useAuth } from '../../../providers/AuthProvider';
import { api } from '../../../services/api';
import { colors, spacing } from '../../../constants/theme';

export default function ProfileScreen() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.displayName || '');

  async function handleSave() {
    try {
      await api.put('/users/profile', { displayName: name });
      await refreshUser();
      Alert.alert('Saved', 'Profile updated');
    } catch {
      Alert.alert('Error', 'Failed to save');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.label}>Display Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" />
        <Text style={styles.label}>Email</Text>
        <Text style={styles.readOnly}>{user?.email || 'Not set'}</Text>
        <Text style={styles.label}>Gender</Text>
        <Text style={styles.readOnly}>{user?.gender || 'Not set'}</Text>
        <Text style={styles.label}>Age</Text>
        <Text style={styles.readOnly}>{user?.age || 'Not set'}</Text>
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.lg },
  label: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs, marginTop: spacing.md },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16 },
  readOnly: { fontSize: 16, color: colors.textPrimary, paddingVertical: spacing.sm },
  saveButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: spacing.xl },
  saveButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
