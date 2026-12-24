import { Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { ExerciseThumb } from '@/components/exercise-picture';
import { SortableList } from '@/components/sortable-list';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, EntryRow, Field, Heading, IconButton, Row, Screen } from '@/components/ui';
import { useFindExercise } from '@/lib/exercises';
import { updatePlan, type Plan } from '@/lib/plans';

/** Names a plan and picks its exercises. `children` go below the exercises. */
export function PlanEditor({
  plan,
  title,
  onAdd,
  onDelete,
  children,
}: {
  plan: Plan;
  title: string;
  /** Opens the page to pick an exercise. */
  onAdd: () => void;
  /** Puts a bin in the header that calls this. */
  onDelete?: () => void;
  children: ReactNode;
}) {
  const { id, name, exercises } = plan;

  const find = useFindExercise();
  return (
    <Screen>
      <Stack.Screen
        options={{
          title,
          headerRight: onDelete
            ? () => <IconButton name="trash" label="Delete plan" onPress={onDelete} />
            : undefined,
        }}
      />
      <Card>
        <Row>
          <Field
            label="Plan name"
            value={name}
            selectTextOnFocus
            onChangeText={(value) => updatePlan(id, { name: value })}
          />
        </Row>
      </Card>
      <Card style={{ gap: 10 }}>
        <Heading>Exercises</Heading>
        {exercises.length === 0 && <ThemedText themeColor="muted">No exercises yet.</ThemedText>}
        <SortableList
          items={exercises}
          onReorder={(items) => updatePlan(id, { exercises: items })}
          renderItem={(exercise) => (
            <EntryRow
              left={<ExerciseThumb name={exercise} />}
              title={exercise}
              detail={find(exercise)?.muscle}
              onDelete={() =>
                updatePlan(id, { exercises: exercises.filter((item) => item !== exercise) })
              }
            />
          )}
        />
        {exercises.length > 1 && (
          <ThemedText type="small" themeColor="muted">
            Drag the handle to change the order.
          </ThemedText>
        )}
      </Card>
      <Button secondary label="Add exercise" icon="add" onPress={onAdd} />
      {children}
      <ThemedText type="small" themeColor="muted">
        Changes are saved as you make them.
      </ThemedText>
    </Screen>
  );
}
