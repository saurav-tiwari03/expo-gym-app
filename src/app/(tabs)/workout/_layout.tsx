import { Stack } from 'expo-router';

import { stackOptions } from '@/constants/navigation';

export const unstable_settings = { anchor: 'index' };

/** These screens keep the tab bar on screen. */
export default function WorkoutLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="session" options={{ title: 'Workout' }} />
      <Stack.Screen name="plan" options={{ title: 'Workout plan' }} />
      <Stack.Screen name="add-exercise" options={{ title: 'Add exercise' }} />
      <Stack.Screen name="exercise" options={{ title: 'Exercise' }} />
      <Stack.Screen name="details" options={{ title: 'Workout details' }} />
    </Stack>
  );
}
