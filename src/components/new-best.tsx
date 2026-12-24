import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, Row } from '@/components/ui';

/** "New personal best: 62.5 kg × 8" */
export function NewBest({ text }: { text: string }) {
  return (
    <Row style={styles.row}>
      <Icon name="trophy" size={18} color="trophy" />
      <ThemedText type="smallBold" accessibilityLiveRegion="polite">
        New personal best: {text}
      </ThemedText>
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    justifyContent: 'center',
  },
});
