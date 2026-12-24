import { Stack } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import type { HeaderMenuProps } from '@/components/header-menu.types';
import { ThemedText } from '@/components/themed-text';
import { Icon, IconButton } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

/** The ••• button at the top right, for everything but the iPhone, which has its own dropdown. */
export function HeaderMenu({ label, actions }: HeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => <IconButton name="more" label={label} onPress={() => setOpen(true)} />,
        }}
      />
      <Modal transparent visible={open} animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel="Close menu" onPress={close} style={StyleSheet.absoluteFill} />
        <View style={styles.menu}>
          {actions.map(({ label: title, icon, onPress, disabled, destructive }) => (
            <Pressable
              key={title}
              accessibilityRole="menuitem"
              disabled={disabled}
              onPress={() => {
                close();
                onPress();
              }}
              style={[styles.action, disabled && styles.disabled]}>
              <Icon name={icon} size={18} />
              <ThemedText style={destructive && styles.destructive}>{title}</ThemedText>
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    top: 60,
    right: Spacing.three,
    minWidth: 220,
    paddingVertical: Spacing.two,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.raised,
  },
  action: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.three,
  },
  disabled: {
    opacity: 0.4,
  },
  destructive: {
    color: '#E5484D',
  },
});
