import { confirm } from '@/lib/confirm';
import type { Plan } from '@/lib/plans';
import { getDoneSets, session, startSession, type Session } from '@/lib/session';

/** Asks before throwing away the workout in progress. */
export function confirmDiscard({ name }: Session) {
  confirm({
    title: 'Discard this workout?',
    message: `${name} won’t be saved.`,
    action: 'Discard',
    onConfirm: () => session.set(null),
  });
}

export const isWorkoutOf = (active: Session | null, plan: Plan) =>
  active !== null && (active.plan ? active.plan === plan.id : active.name === plan.name);

/**
 * Opens the plan's workout: the one in progress if there is one, else a new one. Asks first if
 * that throws away sets you finished in another plan's workout.
 */
export function beginWorkout(plan: Plan, open: () => void) {
  const active = session.get();
  function start() {
    startSession(plan);
    open();
  }
  if (isWorkoutOf(active, plan)) open();
  else if (!active || getDoneSets(active).length === 0) start();
  else {
    confirm({
      title: `Start ${plan.name}?`,
      message: `${active.name} isn’t finished. The sets you ticked in it won’t be saved.`,
      action: 'Discard and start',
      onConfirm: start,
    });
  }
}
