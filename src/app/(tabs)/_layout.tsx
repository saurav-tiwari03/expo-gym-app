import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { settings } from '@/lib/settings';

export default function TabLayout() {
  const { onboarded } = settings.useValue();
  if (!onboarded) return <Redirect href="/setup" />;
  return <AppTabs />;
}
