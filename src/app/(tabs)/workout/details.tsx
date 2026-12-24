import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DayChips } from '@/components/day-picker';
import { ExerciseThumb } from '@/components/exercise-picture';
import { RoundIcon, SetRows, SetsCard, SetsEditor } from '@/components/sets-editor';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Empty, Heading, Row, Screen } from '@/components/ui';
import { confirm, confirmDelete } from '@/lib/confirm';
import { formatDay, isSameDay } from '@/lib/dates';
import { useFindExercise } from '@/lib/exercises';
import { count } from '@/lib/numbers';
import { afterSlide } from '@/lib/workout-flow';
import {
  findSameWorkout,
  getHistory,
  getVolume,
  groupByExercise,
  moveHistoryItem,
  removeHistoryItem,
  removeSets,
  replaceSets,
  workouts,
  workoutSets,
  type HistoryItem,
  type WorkoutSet,
} from '@/lib/workouts';

/** A saved workout. Tap an exercise to change its sets, or the date to move the workout. */
export default function WorkoutDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [editing, setEditing] = useState<string | null>(null);
  const history = getHistory(workouts.useAll(), workoutSets.useAll());
  const item = history.find((entry) => entry.id === id);

  if (!item) {
    return (
      <Screen>
        <Empty>This workout was deleted.</Empty>
      </Screen>
    );
  }

  function removeWorkout() {
    if (!item) return;
    router.back();
    afterSlide(() => removeHistoryItem(item));
  }

  function removeExercise(sets: WorkoutSet[]) {
    if (!item) return;
    const left = item.sets.find((set) => !sets.includes(set));
    if (!left) {
      removeWorkout();
      return;
    }
    removeSets(sets);
    setEditing(null);
    showWorkoutWith(left);
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: item.name }} />
      <Summary item={item} />
      {groupByExercise(item.sets).map(({ exercise, sets }) => {
        const header = <ExerciseTitle name={exercise} />;
        return exercise === editing ? (
          <SetsEditor
            key={exercise}
            name={exercise}
            sets={sets}
            header={header}
            deleteLabel={`Delete ${exercise}`}
            onDelete={() =>
              confirmDelete(`${exercise}, ${formatDay(item.loggedAt)}`, () => removeExercise(sets))
            }
            onSave={(edited) => replaceSets(sets, edited)}
            onClose={() => setEditing(null)}
          />
        ) : (
          <SetsCard key={exercise} header={header} onPress={() => setEditing(exercise)}>
            <SetRows sets={sets} />
          </SetsCard>
        );
      })}
      <Button
        secondary
        label="Delete workout"
        onPress={() =>
          confirmDelete(`${item.name}, ${formatDay(item.loggedAt)}`, removeWorkout, 'workout')
        }
      />
    </Screen>
  );
}

/** Sets logged outside a workout go by their first set's id, which editing can change. */
function showWorkoutWith({ id }: WorkoutSet) {
  const item = getHistory(workouts.get(), workoutSets.get()).find(({ sets }) =>
    sets.some((set) => set.id === id)
  );
  if (item) router.setParams({ id: item.id });
}

function Summary({ item }: { item: HistoryItem }) {
  const [pickingDay, setPickingDay] = useState(false);

  function move(date: Date) {
    moveHistoryItem(item, date.getTime());
    if (item.sets.length > 0) showWorkoutWith(item.sets[0]);
    setPickingDay(false);
  }

  function pick(date: Date) {
    if (isSameDay(date, item.loggedAt)) {
      setPickingDay(false);
    } else if (findSameWorkout(item, date.getTime())) {
      confirm({
        title: 'Join the two workouts?',
        message: `You already have ${item.name} on ${formatDay(date)}. They become one workout.`,
        action: 'Join workouts',
        onConfirm: () => move(date),
      });
    } else {
      move(date);
    }
  }

  return (
    <Card style={styles.summary}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Date: ${formatDay(item.loggedAt)}. Change date`}
        onPress={() => setPickingDay((picking) => !picking)}>
        <Row>
          <View style={styles.grow}>
            <Heading>{formatDay(item.loggedAt)}</Heading>
          </View>
          <RoundIcon name={pickingDay ? 'close' : 'calendar'} />
        </Row>
      </Pressable>
      {pickingDay && <DayChips label="Move to" selected={item.loggedAt} onPick={pick} />}
      <View style={styles.facts}>
        <ThemedText type="small" themeColor="muted">
          {count(groupByExercise(item.sets).length, 'exercise')} · {count(item.sets.length, 'set')} ·{' '}
          {Math.round(getVolume(item.sets)).toLocaleString()} kg lifted
        </ThemedText>
        {item.workout && (
          <ThemedText type="small" themeColor="muted">
            {item.workout.minutes} min · about {item.workout.kcal} kcal
          </ThemedText>
        )}
      </View>
    </Card>
  );
}

function ExerciseTitle({ name }: { name: string }) {
  const find = useFindExercise();
  return (
    <Row style={styles.exercise}>
      <ExerciseThumb name={name} />
      <View style={styles.grow}>
        <ThemedText style={styles.name}>{name}</ThemedText>
        <ThemedText type="small" themeColor="muted">
          {find(name)?.muscle ?? 'Your exercise'}
        </ThemedText>
      </View>
    </Row>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  summary: {
    gap: 10,
  },
  facts: {
    gap: 4,
  },
  exercise: {
    flex: 1,
    gap: 14,
  },
  name: {
    fontWeight: 700,
  },
});
