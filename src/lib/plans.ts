import { createObject } from '@/lib/storage';
import type { Workout } from '@/lib/workouts';

export type Plan = { id: string; name: string; exercises: string[] };

const NEW_NAME = 'New plan';
const PREFIX = 'plan-';

export const plans = createObject<{ items: Plan[] }>('plans.v1', { items: [] });

/** Older versions also saved ready-made plans here, under ids without the prefix. */
const isOwn = (plan: Plan) => plan.id.startsWith(PREFIX);
/** Opened with Create Plan and left without changing anything. */
const isUntouched = (plan: Plan) => plan.name === NEW_NAME && plan.exercises.length === 0;

/** The plans you made, oldest first. */
export function usePlans() {
  return plans.useValue().items.filter((plan) => isOwn(plan) && !isUntouched(plan));
}

export function usePlan(id: string) {
  return plans.useValue().items.find((plan) => plan.id === id);
}

export function createPlan() {
  const id = `${PREFIX}${Date.now()}`;
  const kept = plans.get().items.filter((plan) => isOwn(plan) && !isUntouched(plan));
  plans.set({ items: [...kept, { id, name: NEW_NAME, exercises: [] }] });
  return id;
}

export function updatePlan(id: string, changes: Partial<Omit<Plan, 'id'>>) {
  plans.set({
    items: plans.get().items.map((plan) => (plan.id === id ? { ...plan, ...changes } : plan)),
  });
}

export function deletePlan(id: string) {
  plans.set({ items: plans.get().items.filter((plan) => plan.id !== id) });
}

/** The plan after the one trained last, going round in order. */
export function getNextPlan(all: Plan[], workouts: Workout[]): Plan | undefined {
  const ready = all.filter((plan) => plan.exercises.length > 0);
  const last = workouts.findLast((workout) => ready.some((plan) => plan.name === workout.name));
  const index = ready.findIndex((plan) => plan.name === last?.name);
  return ready[(index + 1) % ready.length];
}
