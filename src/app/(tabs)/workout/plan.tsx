import { router, useLocalSearchParams } from 'expo-router';

import { PlanEditor } from '@/components/plan-editor';
import { Button, Empty, Screen } from '@/components/ui';
import { confirmDelete } from '@/lib/confirm';
import { beginWorkout, isWorkoutOf } from '@/lib/begin-workout';
import { deletePlan, usePlan } from '@/lib/plans';
import { session } from '@/lib/session';
import { afterSlide, useWorkoutBase } from '@/lib/workout-flow';

export default function WorkoutPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = usePlan(id);
  const active = session.useValue();
  const base = useWorkoutBase();

  if (!plan) {
    return (
      <Screen>
        <Empty>This plan was deleted.</Empty>
      </Screen>
    );
  }

  function start() {
    if (!plan) return;
    beginWorkout(plan, () => router.replace(`${base}/session`));
  }

  function remove() {
    if (!plan) return;
    confirmDelete(
      plan.name,
      () => {
        router.back();
        afterSlide(() => deletePlan(id));
      },
      'plan'
    );
  }

  return (
    <PlanEditor
      plan={plan}
      title="Workout plan"
      onAdd={() => router.push({ pathname: `${base}/add-exercise`, params: { id } })}
      onDelete={remove}>
      <Button
        label={isWorkoutOf(active, plan) ? 'Continue workout' : 'Start workout'}
        icon="arrow"
        disabled={plan.exercises.length === 0}
        onPress={start}
      />
    </PlanEditor>
  );
}
