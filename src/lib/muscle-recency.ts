import type { Slug } from 'react-native-body-highlighter';

import type { Muscle, useFindExercise } from '@/lib/exercises';
import type { WorkoutSet } from '@/lib/workouts';

/** The muscles on the body picture, from top to bottom. */
export const BODY_PARTS = {
  trapezius: 'Traps',
  deltoids: 'Shoulders',
  chest: 'Chest',
  'upper-back': 'Back',
  'lower-back': 'Lower back',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearm: 'Forearms',
  abs: 'Abs',
  gluteal: 'Glutes',
  quadriceps: 'Quads',
  adductors: 'Inner thighs',
  hamstring: 'Hamstrings',
  calves: 'Calves',
} satisfies Partial<Record<Slug, string>>;

export type BodyPart = keyof typeof BODY_PARTS;

const MAIN: Record<Muscle, BodyPart> = {
  Chest: 'chest',
  Back: 'upper-back',
  Shoulders: 'deltoids',
  Biceps: 'biceps',
  Triceps: 'triceps',
  Quads: 'quadriceps',
  Hamstrings: 'hamstring',
  Glutes: 'gluteal',
  Calves: 'calves',
  Abs: 'abs',
  Forearms: 'forearm',
};

/** Exercises that work a different muscle than the one they're listed under. */
const INSTEAD: Record<string, BodyPart> = { Shrugs: 'trapezius' };

/** Muscles without an exercise of their own that these also work hard. */
const ALSO: Record<string, BodyPart[]> = {
  'Bent-Over Barbell Row': ['lower-back'],
  Deadlift: ['lower-back', 'gluteal', 'hamstring'],
  'Romanian Deadlifts': ['lower-back', 'gluteal'],
  'Sumo Squat': ['adductors', 'gluteal'],
  'Barbell Squat': ['gluteal'],
  'Bulgarian Dumbbell Split Squats': ['gluteal'],
  Lunges: ['gluteal'],
};

type Find = ReturnType<typeof useFindExercise>;

function getBodyParts(exercise: string, find: Find): BodyPart[] {
  const muscle = find(exercise)?.muscle;
  if (!muscle) return [];
  return [INSTEAD[exercise] ?? MAIN[muscle], ...(ALSO[exercise] ?? [])];
}

/** Whole calendar days, so last night's workout was yesterday. */
function countDaysAgo(loggedAt: number, now: Date) {
  const midnight = (time: number | Date) => new Date(time).setHours(0, 0, 0, 0);
  // Rounded because a day is an hour shorter or longer when the clocks change.
  return Math.max(Math.round((midnight(now) - midnight(loggedAt)) / (24 * 60 * 60 * 1000)), 0);
}

/** How many days ago each muscle was last trained, or null if it never was. */
export function getLastTrained(sets: WorkoutSet[], now: Date, find: Find) {
  const last = new Map<BodyPart, number>();
  for (const set of sets) {
    const daysAgo = countDaysAgo(set.loggedAt, now);
    for (const part of getBodyParts(set.exercise, find)) {
      last.set(part, Math.min(last.get(part) ?? Infinity, daysAgo));
    }
  }
  return (part: BodyPart) => last.get(part) ?? null;
}
