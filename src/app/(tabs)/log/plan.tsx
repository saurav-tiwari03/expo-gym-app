import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ExerciseThumb } from '@/components/exercise-picture';
import { HeaderMenu } from '@/components/header-menu';
import { PlanHeader } from '@/components/plan-header';
import { ThemedText } from '@/components/themed-text';
import {
  Card,
  Empty,
  Heading,
  Icon,
  LinkRow,
  List,
  Row,
  Screen,
  type IconName,
} from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { confirmDelete } from '@/lib/confirm';
import { isSameDay, useNow } from '@/lib/dates';
import { describeMuscles, getTarget } from '@/lib/exercises';
import { count } from '@/lib/numbers';
import { deletePlan, usePlan } from '@/lib/plans';
import { estimateKcal } from '@/lib/session';
import { afterSlide } from '@/lib/workout-flow';
import { MINUTES_PER_EXERCISE, workoutSets } from '@/lib/workouts';

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = usePlan(id);
  const now = useNow();
  const today = workoutSets.useAll().filter((set) => isSameDay(set.loggedAt, now));

  if (!plan) {
    return (
      <Screen>
        <Empty>This plan was deleted.</Empty>
      </Screen>
    );
  }

  const { name, exercises } = plan;
  const minutes = exercises.length * MINUTES_PER_EXERCISE;

  function remove() {
    confirmDelete(
      name,
      () => {
        router.back();
        afterSlide(() => deletePlan(id));
      },
      'plan'
    );
  }

  function edit() {
    router.push({ pathname: '/log/edit-plan', params: { id } });
  }

  return (
    <Screen>
      <HeaderMenu
        label="Plan options"
        actions={[
          { label: 'Edit plan', icon: 'edit', onPress: edit },
          { label: 'Delete plan', icon: 'trash', destructive: true, onPress: remove },
        ]}
      />

      <PlanHeader name={name} detail={describeMuscles(exercises)} />

      <Card style={styles.stats}>
        <Stat icon="dumbbell" value={String(exercises.length)} label="Exercises" />
        <Stat icon="clock" value={`${minutes} min`} label="Est. Time" divider />
        <Stat icon="flame" value={String(estimateKcal(minutes))} label="Est. Cal" divider />
      </Card>

      <View style={styles.heading}>
        <Heading>Exercises ({exercises.length})</Heading>
      </View>
      {exercises.length === 0 ? (
        <Empty>No exercises yet. Tap ••• and then Edit plan to add some.</Empty>
      ) : (
        <List>
          {exercises.map((exercise, index) => {
            const target = getTarget(exercise, index);
            const done = today.filter((set) => set.exercise === exercise).length;
            return (
              <LinkRow
                key={exercise}
                left={<ExerciseThumb name={exercise} />}
                title={exercise}
                detail={`${count(target.sets, 'set')} · ${target.reps} reps`}
                value={done > 0 ? `${done} done` : undefined}
                onPress={() =>
                  router.push({ pathname: '/log/exercise', params: { name: exercise, plan: name } })
                }
              />
            );
          })}
        </List>
      )}
    </Screen>
  );
}

function Stat({
  icon,
  value,
  label,
  divider,
}: {
  icon: IconName;
  value: string;
  label: string;
  divider?: boolean;
}) {
  return (
    <Row style={[styles.stat, divider && styles.divider]}>
      <Icon name={icon} size={20} color="accent" />
      <ThemedText style={styles.value}>{value}</ThemedText>
      <ThemedText themeColor="muted" style={styles.label}>
        {label}
      </ThemedText>
    </Row>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    paddingHorizontal: 0,
    gap: 0,
  },
  stat: {
    flex: 1,
    flexDirection: 'column',
    gap: 2,
  },
  divider: {
    borderLeftWidth: 1,
    borderLeftColor: Colors.raised,
  },
  value: {
    marginTop: Spacing.one,
    fontWeight: 700,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
  },
  heading: {
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
});
