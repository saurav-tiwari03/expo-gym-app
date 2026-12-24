import type { ComponentProps } from 'react';
import type { Stack } from 'expo-router';

import { Colors } from '@/constants/theme';

/** Header for every screen that slides in over a tab. */
export const stackOptions: ComponentProps<typeof Stack>['screenOptions'] = {
  headerStyle: { backgroundColor: Colors.background },
  headerShadowVisible: false,
  headerTintColor: Colors.text,
  headerTitleAlign: 'center',
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: Colors.background },
};
