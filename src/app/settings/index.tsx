import { router } from 'expo-router';

import { LinkRow, List, Screen } from '@/components/ui';
import { cloud, hasServer } from '@/lib/cloud-backup';

export default function SettingsScreen() {
  const { email } = cloud.useValue();
  return (
    <Screen>
      {hasServer && (
        <List>
          <LinkRow
            icon="person"
            iconColor="accent"
            title="Account & backup"
            detail={email ?? 'Sign up with your email'}
            onPress={() => router.push('/settings/cloud')}
          />
        </List>
      )}
      <List>
        <LinkRow
          icon="person"
          title="My profile"
          detail="Birthday, height, weight, goal"
          onPress={() => router.push('/settings/profile')}
        />
        <LinkRow
          icon="target"
          title="Goals & targets"
          detail="Calories, macros, water, weight, rest"
          onPress={() => router.push('/settings/goals')}
        />
        <LinkRow
          icon="bell"
          title="Reminders"
          detail="Workout, meals, water"
          onPress={() => router.push('/settings/reminders')}
        />
        <LinkRow
          icon="appearance"
          title="Appearance"
          detail="Dark mode, accent color"
          onPress={() => router.push('/settings/appearance')}
        />
        <LinkRow
          icon="data"
          title="Data & backup"
          detail="Export, restore, clear data"
          onPress={() => router.push('/settings/data')}
        />
        <LinkRow
          icon="camera"
          title="Food photos"
          detail="Your Gemini key"
          onPress={() => router.push('/settings/gemini')}
        />
        <LinkRow
          icon="heart"
          title="Health integration"
          detail="Apple Health"
          onPress={() => router.push('/settings/health')}
        />
      </List>
    </Screen>
  );
}
