import { Pedometer } from 'expo-sensors';
import { Platform } from 'react-native';

export type StepAccess = 'granted' | 'ask' | 'denied' | 'unavailable';

/** Whether the iPhone lets the app read its step count. Android has no step history to read. */
export async function getStepAccess(): Promise<StepAccess> {
  if (Platform.OS !== 'ios' || !(await Pedometer.isAvailableAsync())) return 'unavailable';
  const { granted, status } = await Pedometer.getPermissionsAsync();
  if (granted) return 'granted';
  return status === 'undetermined' ? 'ask' : 'denied';
}

export async function requestStepAccess() {
  await Pedometer.requestPermissionsAsync();
}

/** Steps between two times. The iPhone only keeps the past seven days. */
export async function readSteps(start: Date, end: Date) {
  return (await Pedometer.getStepCountAsync(start, end)).steps;
}
