import { router, useLocalSearchParams } from 'expo-router';

import { PlanEditor } from '@/components/plan-editor';
import { Button, Empty, Screen } from '@/components/ui';
import { usePlan } from '@/lib/plans';

export default function EditPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = usePlan(id);

  if (!plan) {
    return (
      <Screen>
        <Empty>This plan was deleted.</Empty>
      </Screen>
    );
  }

  return (
    <PlanEditor
      plan={plan}
      title="Edit plan"
      onAdd={() => router.push({ pathname: '/log/add-exercise', params: { id } })}>
      <Button label="Done" icon="check" onPress={() => router.back()} />
    </PlanEditor>
  );
}
