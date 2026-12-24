import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ExerciseList } from '@/components/exercise-list';
import { ThemedText } from '@/components/themed-text';
import { Badge, Card, Empty, Heading, Icon, LinkRow, Row, Screen, Segments } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { openExerciseEntry } from '@/lib/entry';
import { describeMuscles } from '@/lib/exercises';
import { count } from '@/lib/numbers';
import { createPlan, usePlans } from '@/lib/plans';

const VIEWS = ['My Programs', 'Quick Log'] as const;

export default function LogWorkoutScreen() {
  const [view, setView] = useState<(typeof VIEWS)[number]>('My Programs');

  function logExercise(name: string) {
    openExerciseEntry(name);
    router.push('/log/entry');
  }

  return (
    <Screen>
      <Segments options={VIEWS} value={view} onChange={setView} />
      {view === 'My Programs' ? (
        <Plans />
      ) : (
        <>
          <ThemedText themeColor="muted" style={styles.hint}>
            Pick one exercise to log its sets without a plan.
          </ThemedText>
          <ExerciseList allowNew onPick={logExercise} />
        </>
      )}
    </Screen>
  );
}

function Plans() {
  const plans = usePlans();

  function create() {
    router.push({ pathname: '/log/edit-plan', params: { id: createPlan() } });
  }

  return (
    <>
      <Row style={styles.head}>
        <Heading>Workout Plans</Heading>
        <Pressable accessibilityRole="button" hitSlop={12} onPress={create} style={styles.create}>
          <Icon name="add" size={14} color="accent" />
          <ThemedText type="small" themeColor="accent">
            Create Plan
          </ThemedText>
        </Pressable>
      </Row>
      {plans.length === 0 && (
        <Empty>No plans yet. Tap Create Plan, name it and pick your exercises.</Empty>
      )}
      {plans.map((plan) => (
        <Card key={plan.id} style={styles.plan}>
          <LinkRow
            left={<Badge letter={plan.name} />}
            title={plan.name}
            detail={describeMuscles(plan.exercises) || count(plan.exercises.length, 'exercise')}
            onPress={() => router.push({ pathname: '/log/plan', params: { id: plan.id } })}
          />
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    paddingHorizontal: Spacing.one,
  },
  head: {
    justifyContent: 'space-between',
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  create: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  plan: {
    paddingVertical: Spacing.one,
    borderRadius: 16,
  },
});
