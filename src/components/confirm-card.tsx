import { Pressable, StyleSheet, View } from 'react-native';

import { BottomSheet } from '@/components/bottom-sheet';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { answer, useConfirmation } from '@/lib/confirm';

/** Asks a question in a bottom sheet when something calls `confirm`. */
export function ConfirmCard() {
  const confirmation = useConfirmation();
  if (!confirmation) return null;
  const { title, message, action } = confirmation;
  return (
    <BottomSheet key={title} onDismiss={() => answer(confirmation, false)}>
      {(close) => (
        <>
          <View style={styles.text}>
            <ThemedText accessibilityRole="header" style={styles.title}>
              {title}
            </ThemedText>
            <ThemedText themeColor="muted" style={styles.message}>
              {message}
            </ThemedText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => close(() => answer(confirmation, true))}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <ThemedText style={styles.actionText}>{action}</ThemedText>
          </Pressable>
          <Button secondary label="Cancel" onPress={() => close()} />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  text: {
    gap: 6,
    paddingVertical: Spacing.two,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  action: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#D6373D',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: 700,
  },
  pressed: {
    opacity: 0.75,
  },
});
