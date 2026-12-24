import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ExerciseList } from '@/components/exercise-list';
import { Empty, HeaderButton, IconButton, Screen } from '@/components/ui';
import { updatePlan, usePlan } from '@/lib/plans';

/** Adds exercises to a plan: tap one to add it, or Select to tick several. */
export default function AddExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = usePlan(id);
  /** The ticked exercises, or null when a tap adds one straight away. */
  const [selected, setSelected] = useState<string[] | null>(null);

  function add(names: string[]) {
    if (!plan) return;
    updatePlan(id, { exercises: [...new Set([...plan.exercises, ...names])] });
    router.back();
  }

  function pick(name: string) {
    if (!selected) add([name]);
    else if (selected.includes(name)) setSelected(selected.filter((other) => other !== name));
    else setSelected([...selected, name]);
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: selected ? 'Select exercises' : 'Add exercise',
          headerLeft: () =>
            selected ? (
              <IconButton name="close" label="Stop selecting" onPress={() => setSelected(null)} />
            ) : (
              <IconButton name="close" label="Close" onPress={() => router.back()} />
            ),
          headerRight: () =>
            plan &&
            (selected ? (
              <HeaderButton
                label={selected.length > 0 ? `Add ${selected.length}` : 'Add'}
                disabled={selected.length === 0}
                onPress={() => add(selected)}
              />
            ) : (
              <HeaderButton label="Select" onPress={() => setSelected([])} />
            )),
        }}
      />
      {plan ? (
        <ExerciseList
          allowNew
          exclude={plan.exercises}
          selected={selected ?? undefined}
          onPick={pick}
        />
      ) : (
        <Empty>This plan was deleted.</Empty>
      )}
    </Screen>
  );
}
