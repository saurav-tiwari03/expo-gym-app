import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Row } from '@/components/ui';

/** Headline numbers side by side. */
export function StatRow({ stats }: { stats: { label: string; value: string }[] }) {
  return (
    <Row style={styles.row}>
      {stats.map(({ label, value }) => (
        <View key={label} style={styles.stat}>
          <ThemedText style={styles.value}>{value}</ThemedText>
          <ThemedText themeColor="muted" style={styles.label}>
            {label}
          </ThemedText>
        </View>
      ))}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-start',
  },
  stat: {
    flex: 1,
  },
  value: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: 700,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
  },
});
