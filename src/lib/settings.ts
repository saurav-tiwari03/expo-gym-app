import { createObject } from '@/lib/storage';

export type AccentName = 'lime' | 'bright' | 'blue' | 'orange' | 'pink';

export type Gender = 'Male' | 'Female' | 'Other';
export type Aim = 'Build muscle' | 'Gain strength' | 'Lose fat' | 'Maintain';
export type Activity = 'Mostly sitting' | 'Lightly active' | 'On my feet' | 'Very active';

export const settings = createObject('settings.v1', {
  name: 'Saurav',
  gender: null as Gender | null,
  /** "YYYY-MM-DD" */
  birthday: null as string | null,
  /** Centimeters. */
  height: null as number | null,
  aim: null as Aim | null,
  activity: null as Activity | null,
  /** Workouts per week, for the calorie estimate. */
  trainingDays: 4,
  /** False until the first-time setup is finished or skipped. */
  onboarded: false,

  kcal: 2400,
  protein: 150,
  carbs: 280,
  fat: 70,
  fibre: 30,
  waterMl: 3000,
  stepGoal: 10000,
  targetKg: null as number | null,
  restSeconds: 120,

  darkMode: true,
  accent: 'lime' as AccentName,

  /** Daily reminder times as "HH:MM", or null when off. */
  workoutReminder: null as string | null,
  mealReminder: null as string | null,
  waterReminder: null as string | null,
});
