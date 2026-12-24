import { Stack } from 'expo-router';

import { stackOptions } from '@/constants/navigation';

export const unstable_settings = { anchor: 'index' };

export default function LogLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="workout" options={{ title: 'Log Workout' }} />
      <Stack.Screen name="plan" options={{ title: '' }} />
      <Stack.Screen name="edit-plan" options={{ title: 'Edit plan' }} />
      <Stack.Screen name="add-exercise" options={{ title: 'Add exercise' }} />
      <Stack.Screen name="entry" options={{ title: 'Log Workout' }} />
      <Stack.Screen name="food" options={{ title: 'Log Food' }} />
      <Stack.Screen name="add-food" options={{ title: 'Add Food' }} />
      <Stack.Screen name="quantity" options={{ title: 'Add Quantity' }} />
      <Stack.Screen name="new-food" options={{ title: 'New food' }} />
      <Stack.Screen name="photo" options={{ title: 'Add with photo' }} />
      <Stack.Screen name="scan" options={{ title: 'Scan barcode' }} />
      <Stack.Screen name="history" options={{ title: 'All logs' }} />
      <Stack.Screen name="meal" options={{ title: 'Meal' }} />
      <Stack.Screen name="details" options={{ title: 'Workout details' }} />
      <Stack.Screen name="exercise" options={{ title: 'Exercise' }} />
    </Stack>
  );
}
