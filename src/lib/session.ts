import { isSameDay } from '@/lib/dates';
import { getTarget } from '@/lib/exercises';
import { plans, type Plan } from '@/lib/plans';
import { weights } from '@/lib/weight';
import { settings } from '@/lib/settings';
import { createOptional } from '@/lib/storage';
import { parseNumber } from '@/lib/numbers';
import { getNewBest } from '@/lib/progression';
import {
  getVolume,
  groupByExercise,
  MINUTES_PER_EXERCISE,
  workouts,
  workoutSets,
  type WorkoutSet,
} from '@/lib/workouts';

/** Weight and reps stay as typed text until the workout is saved. */
export type SessionSet = { weight: string; reps: string; done: boolean };
export type SessionExercise = { name: string; sets: SessionSet[] };

export type Session = {
  /** The plan's id. Missing in workouts started before this was saved. */
  plan?: string;
  name: string;
  startedAt: number;
  finishedAt: number | null;
  /** Which exercise is on screen. */
  current: number;
  restEndsAt: number | null;
  exercises: SessionExercise[];
};

/** The workout in progress. It's saved, so closing the app doesn't lose it. */
export const session = createOptional<Session>('session.v1');

/** The sets from the last time this exercise was trained. */
export function getLastSets(sets: WorkoutSet[], exercise: string) {
  const last = sets.findLast((set) => set.exercise === exercise);
  if (!last) return [];
  const sameWorkout = (set: WorkoutSet) =>
    last.workoutId
      ? set.workoutId === last.workoutId
      : new Date(set.loggedAt).toDateString() === new Date(last.loggedAt).toDateString();
  return sets.filter((set) => set.exercise === exercise && sameWorkout(set));
}

/** Sets to fill in: the same as last time, or the target for a new exercise. */
export function getStartingSets(
  history: WorkoutSet[],
  exercise: string,
  position: number
): SessionSet[] {
  const last = getLastSets(history, exercise);
  if (last.length > 0) {
    return last.map((set) => ({
      weight: set.weight > 0 ? String(set.weight) : '',
      reps: String(set.reps),
      done: false,
    }));
  }
  const target = getTarget(exercise, position);
  return Array.from({ length: target.sets }, () => ({
    weight: '',
    reps: String(target.startReps),
    done: false,
  }));
}

export function startSession({ id, name, exercises }: Plan) {
  const history = workoutSets.get();
  session.set({
    plan: id,
    name,
    startedAt: Date.now(),
    finishedAt: null,
    current: 0,
    restEndsAt: null,
    exercises: exercises.map((exercise, index) => ({
      name: exercise,
      sets: getStartingSets(history, exercise, index),
    })),
  });
}

/**
 * Brings changes to the plan into the workout in progress. Sets you filled in stay, and so does
 * an exercise you took off the plan after finishing a set of it.
 */
export function syncSession() {
  const current = session.get();
  if (!current) return;
  const plan = plans
    .get()
    .items.find(({ id, name }) => (current.plan ? id === current.plan : name === current.name));
  if (!plan || plan.exercises.length === 0) return;

  const old = current.exercises;
  const history = workoutSets.get();
  const exercises = [
    ...plan.exercises.map(
      (name, index) =>
        old.find((exercise) => exercise.name === name) ?? {
          name,
          sets: getStartingSets(history, name, index),
        }
    ),
    ...old.filter(
      ({ name, sets }) => !plan.exercises.includes(name) && sets.some((set) => set.done)
    ),
  ];
  const isSame =
    current.plan === plan.id &&
    current.name === plan.name &&
    exercises.length === old.length &&
    exercises.every((exercise, index) => exercise === old[index]);
  if (isSame) return;

  const onScreen = exercises.findIndex(({ name }) => name === old[current.current]?.name);
  session.set({
    ...current,
    plan: plan.id,
    name: plan.name,
    exercises,
    current: onScreen >= 0 ? onScreen : Math.min(current.current, exercises.length - 1),
  });
}

export function updateSession(changes: Partial<Session>) {
  const current = session.get();
  if (current) session.set({ ...current, ...changes });
}

/** Changes the sets of the exercise at `index`. */
export function updateSets(index: number, change: (sets: SessionSet[]) => SessionSet[]) {
  const current = session.get();
  if (!current) return;
  updateSession({
    exercises: current.exercises.map((exercise, i) =>
      i === index ? { ...exercise, sets: change(exercise.sets) } : exercise
    ),
  });
}

export function isSetValid(set: SessionSet) {
  const weight = parseNumber(set.weight, 0);
  const reps = parseNumber(set.reps);
  return Number.isFinite(weight) && weight >= 0 && Number.isInteger(reps) && reps > 0;
}

export function getDoneSets(current: Pick<Session, 'exercises'>) {
  return current.exercises.flatMap((exercise) =>
    exercise.sets
      .filter((set) => set.done && isSetValid(set))
      .map((set) => ({
        exercise: exercise.name,
        weight: parseNumber(set.weight, 0),
        reps: parseNumber(set.reps),
      }))
  );
}

/** Strength training burns roughly 5 kcal per kg of body weight per hour. */
const KCAL_PER_KG_HOUR = 5;
const ASSUMED_KG = 70;

export function estimateKcal(minutes: number) {
  const bodyKg = weights.get().at(-1)?.kg ?? ASSUMED_KG;
  return Math.round((KCAL_PER_KG_HOUR * bodyKg * minutes) / 60);
}

export function summarize(current: Session) {
  const sets = getDoneSets(current);
  const end = current.finishedAt ?? Date.now();
  const minutes = Math.max(1, Math.round((end - current.startedAt) / 60_000));
  const previous = workouts.get().findLast((workout) => workout.name === current.name);
  const previousVolume = previous
    ? getVolume(workoutSets.get().filter((set) => set.workoutId === previous.id))
    : 0;
  return {
    sets,
    minutes,
    exercises: new Set(sets.map((set) => set.exercise)).size,
    kcal: estimateKcal(minutes),
    bests: groupByExercise(sets).flatMap(({ exercise, sets: done }) => {
      const best = getNewBest(
        done,
        workoutSets.get().filter((set) => set.exercise === exercise)
      );
      return best ? [best] : [];
    }),
    /** Percent change in weight × reps, or null without an earlier workout to compare. */
    overload: previousVolume > 0 ? (getVolume(sets) / previousVolume - 1) * 100 : null,
  };
}

export function saveSession() {
  const current = session.get();
  if (!current) return;
  const { sets, minutes, kcal } = summarize(current);
  const loggedAt = current.finishedAt ?? Date.now();
  const [workout] = workouts.add({ name: current.name, minutes, kcal, loggedAt });
  workoutSets.add(...sets.map((set) => ({ ...set, workoutId: workout.id, loggedAt })));
  session.set(null);
}

/**
 * Saves one finished exercise. With a plan, everything logged from it on the same day counts as
 * one workout.
 */
export function logExercise(
  sets: ReturnType<typeof getDoneSets>,
  loggedAt: number,
  planName?: string
) {
  if (!planName) {
    workoutSets.add(...sets.map((set) => ({ ...set, loggedAt })));
    return;
  }
  const workout =
    workouts
      .get()
      .findLast((item) => item.name === planName && isSameDay(item.loggedAt, loggedAt)) ??
    workouts.add({ name: planName, minutes: 0, kcal: 0, loggedAt })[0];
  workoutSets.add(...sets.map((set) => ({ ...set, loggedAt, workoutId: workout.id })));

  const inWorkout = workoutSets.get().filter((set) => set.workoutId === workout.id);
  const exercises = new Set(inWorkout.map((set) => set.exercise)).size;
  const minutes = Math.max(workout.minutes, exercises * MINUTES_PER_EXERCISE);
  if (minutes > workout.minutes) {
    workouts.update(workout.id, { minutes, kcal: estimateKcal(minutes) });
  }
}

export function startRest() {
  updateSession({ restEndsAt: Date.now() + settings.get().restSeconds * 1000 });
}
