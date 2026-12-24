import { useLocalSearchParams, useSegments } from 'expo-router';

import { getMealForTime, MEALS } from '@/lib/nutrition';

/**
 * The food screens exist twice: inside the Log tab, and over the whole app for the other tabs, so
 * Back always returns to where you started. This gives the prefix of the set you are in.
 */
export function useFoodBase(): '' | '/log' {
  const segments: string[] = useSegments();
  return segments.includes('log') ? '/log' : '';
}

/** The meal and day being logged, which every food screen passes on to the next. */
export function useMealParams() {
  const { meal, day } = useLocalSearchParams<{ meal?: string; day?: string }>();
  const now = new Date();
  return {
    meal: MEALS.find((item) => item === meal) ?? getMealForTime(now),
    day: Number(day) || now.getTime(),
  };
}
