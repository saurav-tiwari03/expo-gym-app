import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

/** A question at the top, its answer in the middle and one button at the bottom. */
export function SetupPage({
  title,
  subtitle,
  note,
  button,
  disabled,
  onContinue,
  centered,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  /** A small line above the button. */
  note?: string;
  button: string;
  disabled?: boolean;
  onContinue: () => void;
  /** Centers the answer in the free space, for pickers. */
  centered?: boolean;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.page, { paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        alwaysBounceVertical={false}
        keyboardShouldPersistTaps="handled">
        <View>
          <ThemedText accessibilityRole="header" style={styles.title}>
            {title}
          </ThemedText>
          {subtitle && <ThemedText themeColor="muted">{subtitle}</ThemedText>}
        </View>
        <View style={[styles.answer, centered && styles.centered]}>{children}</View>
      </ScrollView>
      <View style={styles.footer}>
        {note && (
          <ThemedText type="small" themeColor="muted" style={styles.note}>
            {note}
          </ThemedText>
        )}
        <Button label={button} disabled={disabled} onPress={onContinue} />
        {footer}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.four,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 700,
  },
  answer: {
    gap: 12,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    gap: 12,
  },
  note: {
    textAlign: 'center',
  },
});
