import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { formatDayLabel } from '@/lib/dates';

/** Shows the day something is logged for. Tap it to pick another. */
export function DateButton({
  date,
  now,
  onPress,
}: {
  date: Date;
  now: Date;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Date: ${formatDayLabel(date, now)}. Change date`}
      onPress={onPress}
      style={styles.date}>
      <Icon name="calendar" size={14} />
      <ThemedText style={styles.dateText}>{formatDayLabel(date, now)}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  date: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: Colors.raised,
  },
  dateText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
