import { getDaysAgo, isSameDay } from '@/lib/dates';
import {
  estimateKcal,
  getDoneSets,
  getStartingSets,
  type SessionExercise,
  type SessionSet,
} from '@/lib/session';
import { createOptional } from '@/lib/storage';
import { MINUTES_PER_EXERCISE, workouts, workoutSets } from '@/lib/workouts';

/** A finished workout being typed in. It's saved, so closing the app doesn't lose it. */
export type LogEntry = {
  /** Missing for a single exercise from Quick Log. */
  plan?: string;
  name: string;
  openedAt: number;
  daysAgo: number;
  exercises: SessionExercise[];
};

export const entry = createOptional<LogEntry>('entry.v1');

function open(name: string, exercises: string[], plan?: string) {
  const current = entry.get();
  const isUnfinished =
    current !== null &&
    current.plan === plan &&
    (plan !== undefined || current.name === name) &&
    isSameDay(current.openedAt, Date.now());
  // Kept even if the plan's exercises changed since, so sets you already ticked aren't lost.
  const unfinished = isUnfinished ? current : null;

  const history = workoutSets.get();
  entry.set({
    plan,
    name,
    openedAt: unfinished?.openedAt ?? Date.now(),
    daysAgo: unfinished?.daysAgo ?? 0,
    exercises: exercises.map(
      (exercise, index) =>
        unfinished?.exercises.find((item) => item.name === exercise) ?? {
          name: exercise,
          sets: getStartingSets(history, exercise, index),
        }
    ),
  });
}

/** Picks up where you left off if you started logging the same thing today. */
export const openExerciseEntry = (exercise: string) => open(exercise, [exercise]);

export function updateEntrySets(index: number, change: (sets: SessionSet[]) => SessionSet[]) {
  const current = entry.get();
  if (!current) return;
  entry.set({
    ...current,
    exercises: current.exercises.map((exercise, i) =>
      i === index ? { ...exercise, sets: change(exercise.sets) } : exercise
    ),
  });
}

export function setEntryDay(daysAgo: number) {
  const current = entry.get();
  if (current) entry.set({ ...current, daysAgo });
}

/** Saves the ticked sets. */
export function saveEntry() {
  const current = entry.get();
  if (!current) return;
  const sets = getDoneSets(current);
  const loggedAt = getDaysAgo(new Date(), current.daysAgo).getTime();
  let workoutId: string | undefined;

  if (current.plan) {
    const minutes = new Set(sets.map((set) => set.exercise)).size * MINUTES_PER_EXERCISE;
    const [workout] = workouts.add({
      name: current.name,
      minutes,
      kcal: estimateKcal(minutes),
      loggedAt,
    });
    workoutId = workout.id;
  }
  workoutSets.add(...sets.map((set) => ({ ...set, loggedAt, ...(workoutId && { workoutId }) })));
  entry.set(null);
}
