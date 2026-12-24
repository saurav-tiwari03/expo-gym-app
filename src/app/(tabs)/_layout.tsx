import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { cloud, hasServer } from '@/lib/cloud-backup';
import { settings } from '@/lib/settings';

export default function TabLayout() {
  const { onboarded } = settings.useValue();
  const { asked, email } = cloud.useValue();
  if (hasServer && !asked && email === null) return <Redirect href="/sign-in" />;
  if (!onboarded) return <Redirect href="/setup" />;
  return <AppTabs />;
}
