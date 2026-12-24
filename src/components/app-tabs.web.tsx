import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

/** The glass bar is iOS only, so the browser gets a plain one with the same tabs. */
export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList style={styles.bar}>
        <TabTrigger name="index" href="/" asChild>
          <TabButton>Today</TabButton>
        </TabTrigger>
        <TabTrigger name="workout" href="/workout" asChild>
          <TabButton>Workout</TabButton>
        </TabTrigger>
        <TabTrigger name="log" href="/log" asChild>
          <TabButton>Log</TabButton>
        </TabTrigger>
        <TabTrigger name="nutrition" href="/nutrition" asChild>
          <TabButton>Nutrition</TabButton>
        </TabTrigger>
        <TabTrigger name="body" href="/body" asChild>
          <TabButton>Body</TabButton>
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'>;

function TabButton({ children, isFocused, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} style={styles.tab}>
      <ThemedText type="small" themeColor={isFocused ? 'accent' : 'text'}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.two,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  tab: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
});
