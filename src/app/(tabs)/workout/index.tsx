import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ExerciseList } from '@/components/exercise-list';
import { ThemedText } from '@/components/themed-text';
import {
  Button,
  Card,
  Empty,
  Heading,
  Icon,
  IconButton,
  LinkRow,
  List,
  Row,
  Screen,
  Segments,
} from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { beginWorkout } from '@/lib/begin-workout';
import { formatShortDay } from '@/lib/dates';
import { describeMuscles } from '@/lib/exercises';
import { count } from '@/lib/numbers';
import { createPlan, getNextPlan, usePlans, type Plan } from '@/lib/plans';
import {
  getHistory,
  groupByExercise,
  workouts,
  workoutSets,
} from '@/lib/workouts';

const VIEWS = ['Plans', 'History', 'Exercises'] as const;

export default function WorkoutScreen() {
  const [view, setView] = useState<(typeof VIEWS)[number]>('Plans');
  return (
    <Screen title="Workout">
      <Segments options={VIEWS} value={view} onChange={setView} />
      {view === 'Plans' && <Plans />}
      {view === 'History' && <History />}
      {view === 'Exercises' && (
        <ExerciseList
          onPick={(name) => router.push({ pathname: '/workout/exercise', params: { name } })}
        />
      )}
    </Screen>
  );
}

function Plans() {
  const plans = usePlans();
  const next = getNextPlan(plans, workouts.useAll());

  function create() {
    router.push({ pathname: '/workout/plan', params: { id: createPlan() } });
  }

  return (
    <>
      {plans.length === 0 ? (
        <Card>
          <Heading>My plans</Heading>
          <ThemedText themeColor="muted">
            No plans yet. Create one, name it and pick your exercises.
          </ThemedText>
          <Button label="Create plan" icon="add" onPress={create} />
        </Card>
      ) : (
        <Card style={styles.program}>
          <Row style={styles.head}>
            <View style={styles.grow}>
              <Heading>My plans</Heading>
            </View>
            <IconButton name="add" label="Create plan" color="accent" onPress={create} />
          </Row>
          {plans.map((plan) => (
            <PlanRow
              key={plan.id}
              plan={plan}
              isNext={plan.id === next?.id}
              canStart={plan.exercises.length > 0}
            />
          ))}
        </Card>
      )}
    </>
  );
}

function PlanRow({ plan, isNext, canStart }: { plan: Plan; isNext: boolean; canStart: boolean }) {
  const detail = describeMuscles(plan.exercises) || count(plan.exercises.length, 'exercise');

  function start() {
    beginWorkout(plan, () => router.push('/workout/session'));
  }

  return (
    <View style={[styles.day, isNext && styles.dayCurrent]}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/workout/plan', params: { id: plan.id } })}
        style={({ pressed }) => [styles.dayPress, pressed && styles.pressed]}>
        <View style={styles.grow}>
          <ThemedText style={styles.dayName}>{plan.name}</ThemedText>
          <ThemedText themeColor="muted" style={styles.dayDetail}>
            {isNext ? `Up next · ${detail}` : detail}
          </ThemedText>
        </View>
      </Pressable>
      {canStart && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Start ${plan.name}`}
          hitSlop={8}
          onPress={start}
          style={styles.round}>
          <Icon name="play" size={14} color="onAccent" />
        </Pressable>
      )}
    </View>
  );
}

function History() {
  const history = getHistory(workouts.useAll(), workoutSets.useAll());
  if (history.length === 0) {
    return <Empty>No workouts yet. Finish your first one and it shows up here.</Empty>;
  }
  return (
    <>
      <List>
        <LinkRow
          icon="chart"
          iconColor="accent"
          title="Workout performance"
          detail="Weight lifted and best sets"
          onPress={() => router.push('/performance')}
        />
      </List>
      <List>
        {history.map((item) => (
          <LinkRow
            key={item.id}
            title={item.name}
            detail={`${formatShortDay(item.loggedAt)} · ${count(groupByExercise(item.sets).length, 'exercise')} · ${count(item.sets.length, 'set')}`}
            value={item.workout ? `${item.workout.minutes} min` : undefined}
            onPress={() => router.push({ pathname: '/workout/details', params: { id: item.id } })}
          />
        ))}
      </List>
    </>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  pressed: {
    opacity: 0.75,
  },
  program: {
    paddingHorizontal: 0,
    paddingBottom: Spacing.one,
    gap: 0,
    overflow: 'hidden',
  },
  head: {
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one,
    paddingBottom: Spacing.three,
  },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
  dayCurrent: {
    backgroundColor: Colors.accentSoft,
  },
  dayPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingVertical: 9,
    paddingLeft: Spacing.three,
  },
  dayName: {
    lineHeight: 21,
    fontWeight: 600,
  },
  dayDetail: {
    fontSize: 13,
    lineHeight: 18,
  },
  round: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: Colors.accent,
  },
});
