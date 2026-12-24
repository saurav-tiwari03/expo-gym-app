import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Appearance, Platform } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ConfirmCard } from '@/components/confirm-card';
import { WeightSheet } from '@/components/weight-sheet';
import { stackOptions } from '@/constants/navigation';
import { Colors } from '@/constants/theme';
import { useCloudBackup } from '@/lib/cloud-backup';
import { useRestAlert } from '@/lib/rest-alert';
import { settings } from '@/lib/settings';
import { removeLeftoverPreset, renameSavedExercises } from '@/lib/update-saved-data';

SplashScreen.preventAutoHideAsync();

renameSavedExercises();
removeLeftoverPreset();

const { darkMode } = settings.get();

// Keyboards and alerts otherwise follow the phone's setting instead of the app's.
if (Platform.OS !== 'web') Appearance.setColorScheme(darkMode ? 'dark' : 'light');

const base = darkMode ? DarkTheme : DefaultTheme;
const theme = {
  ...base,
  colors: { ...base.colors, background: Colors.background, primary: Colors.accent },
};

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  useRestAlert();
  useCloudBackup();
  return (
    <ThemeProvider value={theme}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <AnimatedSplashOverlay />
      <Stack screenOptions={stackOptions}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="sign-in" options={{ title: '' }} />
        <Stack.Screen name="setup/index" options={{ title: '' }} />
        <Stack.Screen
          name="setup/[step]"
          options={{ title: '' }}
          getId={({ params }) => params?.step}
        />
        <Stack.Screen name="summary" options={{ title: 'Workout complete' }} />
        <Stack.Screen name="plan" options={{ title: 'Workout plan' }} />
        <Stack.Screen name="add-exercise" options={{ title: 'Add exercise' }} />
        <Stack.Screen name="session" options={{ title: 'Workout' }} />
        <Stack.Screen name="details" options={{ title: 'Workout details' }} />
        <Stack.Screen name="exercise" options={{ title: 'Exercise' }} />
        <Stack.Screen name="food" options={{ title: 'Log Food' }} />
        <Stack.Screen name="add-food" options={{ title: 'Add Food' }} />
        <Stack.Screen name="quantity" options={{ title: 'Add Quantity' }} />
        <Stack.Screen name="new-food" options={{ title: 'New food' }} />
        <Stack.Screen name="photo" options={{ title: 'Add with photo' }} />
        <Stack.Screen name="scan" options={{ title: 'Scan barcode' }} />
        <Stack.Screen name="meal" options={{ title: 'Meal' }} />
        <Stack.Screen name="body-weight" options={{ title: 'Body weight' }} />
        <Stack.Screen name="steps" options={{ title: 'Steps' }} />
        <Stack.Screen name="weekly" options={{ title: 'Weekly summary' }} />
        <Stack.Screen name="progress-photos" options={{ title: 'Progress photos' }} />
        <Stack.Screen name="measurements" options={{ title: 'Body measurements' }} />
        <Stack.Screen name="performance" options={{ title: 'Workout performance' }} />
        <Stack.Screen name="nutrition-stats" options={{ title: 'Nutrition stats' }} />
        <Stack.Screen name="settings/index" options={{ title: 'Settings' }} />
        <Stack.Screen name="settings/profile" options={{ title: 'My profile' }} />
        <Stack.Screen name="settings/goals" options={{ title: 'Goals & targets' }} />
        <Stack.Screen name="settings/reminders" options={{ title: 'Reminders' }} />
        <Stack.Screen name="settings/appearance" options={{ title: 'Appearance' }} />
        <Stack.Screen name="settings/data" options={{ title: 'Data & backup' }} />
        <Stack.Screen name="settings/cloud" options={{ title: 'Account & backup' }} />
        <Stack.Screen name="settings/gemini" options={{ title: 'Food photos' }} />
        <Stack.Screen name="settings/health" options={{ title: 'Health integration' }} />
      </Stack>
      <WeightSheet />
      <ConfirmCard />
    </ThemeProvider>
  );
}
