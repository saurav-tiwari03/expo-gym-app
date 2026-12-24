import { entry } from '@/lib/entry';
import { plans } from '@/lib/plans';
import { session, type SessionExercise } from '@/lib/session';
import { workoutSets } from '@/lib/workouts';

/** Names used by earlier versions of the app. */
const RENAMED: Record<string, string> = {
  'Incline Dumbbell Press': 'Incline Dumbbell Bench Press',
  'Pec Deck': 'Pec Dec Flies',
  'Cable Fly': 'Cable Flies',
  'Push Up': 'Push Ups',
  'Pull Up': 'Pull Ups',
  'Seated Cable Row': 'Mid Back Seated Row',
  'Barbell Row': 'Bent-Over Barbell Row',
  'Triceps Pushdown': 'Cable Triceps Pushdown',
  'Overhead Triceps Extension': 'Overhead Dumbbell Extension',
  Dips: 'Triceps Dips',
  'Preacher Curl': 'Preacher Curls',
  'Hammer Curl': 'Hammer Curls',
  'Shoulder Press': 'Dumbbell Shoulder Press',
  'Lateral Raise': 'Dumbbell Lateral Raises',
  'Face Pull': 'Face Pulls',
  Squat: 'Barbell Squat',
  'Leg Curl': 'Hamstring Curls',
  'Romanian Deadlift': 'Romanian Deadlifts',
  'Walking Lunge': 'Lunges',
};

const rename = (name: string) => RENAMED[name] ?? name;
const isOld = (name: string) => name in RENAMED;

function renameAll(exercises: SessionExercise[]) {
  return exercises.map((exercise) => {
    const name = rename(exercise.name);
    const isTaken = exercises.some((other) => other !== exercise && other.name === name);
    return isTaken ? exercise : { ...exercise, name };
  });
}

/** Moves saved plans and history to the current names. Does nothing once they're all moved. */
export function renameSavedExercises() {
  if (workoutSets.get().some((set) => isOld(set.exercise))) {
    workoutSets.change((set) => ({ ...set, exercise: rename(set.exercise) }));
  }
  const { items } = plans.get();
  if (items.some((plan) => plan.exercises.some(isOld))) {
    plans.set({
      items: items.map((plan) => ({
        ...plan,
        exercises: [...new Set(plan.exercises.map(rename))],
      })),
    });
  }
  const active = session.get();
  if (active?.exercises.some(({ name }) => isOld(name))) {
    session.set({ ...active, exercises: renameAll(active.exercises) });
  }
  const typed = entry.get();
  if (typed?.exercises.some(({ name }) => isOld(name))) {
    entry.set({
      ...typed,
      name: typed.plan ? typed.name : rename(typed.name),
      exercises: renameAll(typed.exercises),
    });
  }
}

/** When the ready-made plans were already gone, on 24 December 2026. */
const PRESETS_REMOVED_AT = 1798066436000;

/** Drops a Push Day left in progress from the ready-made plans. Your own "Push Day" stays. */
export function removeLeftoverPreset() {
  const active = session.get();
  if (active?.name === 'Push Day' && active.startedAt < PRESETS_REMOVED_AT) session.set(null);
}
