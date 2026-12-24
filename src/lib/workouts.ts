import { isSameDay } from '@/lib/dates';
import { createEntryList, type Entry } from '@/lib/storage';

export type WorkoutSet = Entry & {
  exercise: string;
  /** Kilograms. 0 means bodyweight. */
  weight: number;
  reps: number;
  workoutId?: string;
};

export type Workout = Entry & { name: string; minutes: number; kcal: number };

export const workoutSets = createEntryList<WorkoutSet>(
  'sets.v1',
  (set) =>
    typeof set.exercise === 'string' && Number.isFinite(set.weight) && Number.isFinite(set.reps)
);

export const workouts = createEntryList<Workout>(
  'workouts.v1',
  (workout) => typeof workout.name === 'string' && Number.isFinite(workout.minutes)
);

export const MINUTES_PER_EXERCISE = 10;

export function getVolume(sets: Pick<WorkoutSet, 'weight' | 'reps'>[]) {
  return sets.reduce((total, set) => total + set.weight * set.reps, 0);
}

export type HistoryItem = {
  id: string;
  name: string;
  loggedAt: number;
  sets: WorkoutSet[];
  /** Missing for sets logged outside a workout. */
  workout?: Workout;
};

/** Saved workouts, newest first. Sets logged on their own are grouped by day. */
export function getHistory(allWorkouts: Workout[], sets: WorkoutSet[]): HistoryItem[] {
  const items: HistoryItem[] = allWorkouts.map((workout) => ({
    id: workout.id,
    name: workout.name,
    loggedAt: workout.loggedAt,
    sets: sets.filter((set) => set.workoutId === workout.id),
    workout,
  }));
  for (const set of sets.filter((item) => !item.workoutId)) {
    const day = items.find((item) => !item.workout && isSameDay(item.loggedAt, set.loggedAt));
    if (day) day.sets.push(set);
    else items.push({ id: set.id, name: 'Logged sets', loggedAt: set.loggedAt, sets: [set] });
  }
  return items.sort((a, b) => b.loggedAt - a.loggedAt);
}

export function removeHistoryItem(item: HistoryItem) {
  const ids = new Set(item.sets.map((set) => set.id));
  workoutSets.remove((set) => ids.has(set.id));
  workouts.remove((workout) => workout.id === item.workout?.id);
}

/** Deletes one exercise from a day or workout, and the workout too if nothing else was in it. */
export function removeSets(sets: WorkoutSet[]) {
  const ids = new Set(sets.map((set) => set.id));
  const workoutIds = new Set(sets.map((set) => set.workoutId).filter(Boolean));
  workoutSets.remove((set) => ids.has(set.id));
  const left = new Set(workoutSets.get().map((set) => set.workoutId));
  workouts.remove(({ id }) => workoutIds.has(id) && !left.has(id));
}

/** Corrects one exercise's sets in place, so it keeps its spot in the workout. */
export function replaceSets(old: WorkoutSet[], sets: Pick<WorkoutSet, 'weight' | 'reps'>[]) {
  const { exercise, loggedAt, workoutId } = old[0];
  const changed = new Map(old.slice(0, sets.length).map((set, index) => [set.id, sets[index]]));
  const extra = new Set(old.slice(sets.length).map((set) => set.id));
  workoutSets.change((set) => ({ ...set, ...changed.get(set.id) }));
  if (extra.size > 0) workoutSets.remove((set) => extra.has(set.id));
  if (sets.length > old.length) {
    workoutSets.add(
      ...sets
        .slice(old.length)
        .map((set) => ({ ...set, exercise, loggedAt, ...(workoutId && { workoutId }) }))
    );
  }
}

/** Another workout of the same plan on that day. */
export function findSameWorkout({ workout }: HistoryItem, loggedAt: number) {
  if (!workout) return undefined;
  return workouts
    .get()
    .findLast(
      (other) =>
        other.id !== workout.id &&
        other.name === workout.name &&
        isSameDay(other.loggedAt, loggedAt)
    );
}

/** Moves a whole workout to another day. It joins the same plan's workout if there is one. */
export function moveHistoryItem(item: HistoryItem, loggedAt: number) {
  const { workout } = item;
  const other = findSameWorkout(item, loggedAt);
  const ids = new Set(item.sets.map((set) => set.id));
  workoutSets.change((set) =>
    ids.has(set.id)
      ? {
          ...set,
          loggedAt: other?.loggedAt ?? loggedAt,
          ...(other && { workoutId: other.id }),
        }
      : set
  );
  if (!workout) return;
  if (other) {
    workouts.update(other.id, {
      minutes: other.minutes + workout.minutes,
      kcal: other.kcal + workout.kcal,
    });
    workouts.remove(({ id }) => id === workout.id);
  } else {
    workouts.change((entry) => (entry.id === workout.id ? { ...entry, loggedAt } : entry));
  }
}

/** The heaviest set. Between equal weights, the one with more reps. */
export function getBestSet<T extends Pick<WorkoutSet, 'weight' | 'reps'>>(sets: T[]) {
  return sets.reduce<T | undefined>(
    (top, set) =>
      !top || set.weight > top.weight || (set.weight === top.weight && set.reps > top.reps)
        ? set
        : top,
    undefined
  );
}

export function groupByExercise<T extends { exercise: string }>(sets: T[]) {
  const groups = new Map<string, T[]>();
  for (const set of sets) {
    groups.set(set.exercise, [...(groups.get(set.exercise) ?? []), set]);
  }
  return [...groups].map(([exercise, items]) => ({ exercise, sets: items }));
}

export function formatSet({ weight, reps }: Pick<WorkoutSet, 'weight' | 'reps'>) {
  return weight > 0 ? `${weight} kg × ${reps}` : `Bodyweight × ${reps}`;
}
