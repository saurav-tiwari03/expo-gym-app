import { getTarget } from '@/lib/exercises';
import { parseNumber } from '@/lib/numbers';
import type { SessionSet } from '@/lib/session';
import { getBestSet, type WorkoutSet } from '@/lib/workouts';

type Lift = Pick<WorkoutSet, 'weight' | 'reps'>;

/** The smallest step with two 1.25 kg plates. */
const STEP_KG = 2.5;

export type Suggestion = Lift & { /** The weight it builds on. */ from: number };

/**
 * One rep more than last time until every heavy set reaches the top of the exercise's range, then
 * a little more weight from the bottom of it.
 */
export function getSuggestion(name: string, last: Lift[]): Suggestion {
  const from = Math.max(...last.map((set) => set.weight));
  const fewest = Math.min(...last.filter((set) => set.weight === from).map((set) => set.reps));
  const [low, high] = getTarget(name, 0).reps.split('–').map(Number);
  if (from > 0 && fewest >= high) return { from, weight: from + STEP_KG, reps: low };
  return { from, weight: from, reps: fewest + 1 };
}

/** Raises the unticked sets at last time's heaviest weight. Lighter sets stay as they are. */
export function applySuggestion(sets: SessionSet[], { from, weight, reps }: Suggestion) {
  return sets.map((set) => {
    if (set.done || parseNumber(set.weight, 0) !== from) return set;
    if (weight > from) return { ...set, weight: String(weight), reps: String(reps) };
    return parseNumber(set.reps) < reps ? { ...set, reps: String(reps) } : set;
  });
}

export function beats(set: Lift, best: Lift) {
  return set.weight > best.weight || (set.weight === best.weight && set.reps > best.reps);
}

/** The best of `sets` if it beats everything in `history`. Null the first time you do an exercise. */
export function getNewBest<T extends Lift>(sets: T[], history: Lift[]): T | null {
  const top = getBestSet(sets);
  const old = getBestSet(history);
  return top && old && beats(top, old) ? top : null;
}
