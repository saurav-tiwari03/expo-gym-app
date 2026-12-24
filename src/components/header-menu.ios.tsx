import { Stack } from 'expo-router';

import type { HeaderMenuProps } from '@/components/header-menu.types';
import { ICONS } from '@/components/ui';

/** The ••• button at the top right, with the iPhone's own dropdown. */
export function HeaderMenu({ label, actions }: HeaderMenuProps) {
  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Menu icon="ellipsis" accessibilityLabel={label}>
        {actions.map((action) => (
          <Stack.Toolbar.MenuAction
            key={action.label}
            icon={ICONS[action.icon].ios}
            disabled={action.disabled}
            destructive={action.destructive}
            onPress={action.onPress}>
            {action.label}
          </Stack.Toolbar.MenuAction>
        ))}
      </Stack.Toolbar.Menu>
    </Stack.Toolbar>
  );
}
