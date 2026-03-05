import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { colors, spacing } from '../../constants/theme';

interface Props {
  selectedDate: string;
  onSelect: (date: string) => void;
}

export function DaySelector({ selectedDate, onSelect }: Props) {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en', { weekday: 'short' })[0],
      dayNum: d.getDate(),
      isToday: i === 0,
    });
  }

  return (
    <View style={styles.container}>
      {days.map((day) => (
        <Pressable
          key={day.date}
          style={[styles.day, selectedDate === day.date && styles.daySelected]}
          onPress={() => onSelect(day.date)}
        >
          <Text style={[styles.dayName, selectedDate === day.date && styles.textSelected]}>{day.dayName}</Text>
          <Text style={[styles.dayNum, selectedDate === day.date && styles.textSelected]}>{day.dayNum}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg, paddingVertical: spacing.sm },
  day: { alignItems: 'center', padding: spacing.sm, borderRadius: 12, width: 44 },
  daySelected: { backgroundColor: colors.primary },
  dayName: { fontSize: 12, color: colors.textMuted, marginBottom: 4 },
  dayNum: { fontSize: 16, fontWeight: '700', color: colors.primary },
  textSelected: { color: '#FFFFFF' },
});
