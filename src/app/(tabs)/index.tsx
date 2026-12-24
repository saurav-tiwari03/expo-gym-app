import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DailyNutrition } from '@/components/daily-nutrition';
import { DayStrip } from '@/components/day-strip';
import { StepsCard } from '@/components/steps-card';
import { WeekCard } from '@/components/week-summary';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, Icon, IconButton, Row, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { formatDay, isSameDay, useNow } from '@/lib/dates';
import { describeMuscles } from '@/lib/exercises';
import { count } from '@/lib/numbers';
import { beginWorkout } from '@/lib/begin-workout';
import { createPlan, getNextPlan, usePlans, type Plan } from '@/lib/plans';
import { getDoneSets, session, type Session } from '@/lib/session';
import { settings } from '@/lib/settings';
import {
  getHistory,
  groupByExercise,
  MINUTES_PER_EXERCISE,
  workouts,
  workoutSets,
  type HistoryItem,
} from '@/lib/workouts';

function getGreeting(now: Date) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

export default function TodayScreen() {
  const now = useNow();
  const { name } = settings.useValue();
  // Null follows today, so the screen moves on by itself after midnight.
  const [pickedDay, setPickedDay] = useState<Date | null>(null);
  const day = pickedDay ?? now;
  const isToday = isSameDay(day, now);

  return (
    <Screen
      eyebrow={formatDay(day)}
      title={isToday ? 'Today' : day.toLocaleDateString(undefined, { weekday: 'long' })}
      subtitle={isToday ? `${getGreeting(now)}${name ? `, ${name}` : ''}.` : 'What you logged'}
      right={
        <IconButton
          filled
          name="settings"
          label="Settings"
          onPress={() => router.push('/settings')}
        />
      }>
      <DayStrip
        now={now}
        selected={day}
        onSelect={(date) => setPickedDay(isSameDay(date, now) ? null : date)}
      />
      {isToday && <WeekCard />}
      <DailyNutrition day={day} />
      <WorkoutCard day={day} isToday={isToday} />
      <StepsCard day={day} />
    </Screen>
  );
}

function WorkoutCard({ day, isToday }: { day: Date; isToday: boolean }) {
  const history = getHistory(workouts.useAll(), workoutSets.useAll());
  const active = session.useValue();
  const next = getNextPlan(usePlans(), workouts.useAll());
  const done = history.filter((item) => isSameDay(item.loggedAt, day));

  // A workout that was opened but has no finished sets doesn't count as started.
  if (isToday && active && getDoneSets(active).length > 0) return <PlannedWorkout workout={active} resume />;
  if (done.length > 0) return done.map((item) => <DoneWorkout key={item.id} item={item} />);
  if (isToday && next) return <PlannedWorkout workout={next} />;
  if (isToday) return <NoPlans />;
  return (
    <Card>
      <Heading>Workout</Heading>
      <ThemedText themeColor="muted">Rest day. No workout logged.</ThemedText>
    </Card>
  );
}

function NoPlans() {
  return (
    <Card>
      <Heading>Today’s workout</Heading>
      <ThemedText themeColor="muted">
        Create a workout plan with your own exercises and it shows up here.
      </ThemedText>
      <Button
        label="Create plan"
        icon="add"
        onPress={() => router.push({ pathname: '/plan', params: { id: createPlan() } })}
      />
    </Card>
  );
}

function PlannedWorkout(
  props: { workout: Plan; resume?: false } | { workout: Session; resume: true }
) {
  const { workout, resume } = props;
  const exercises = props.resume
    ? props.workout.exercises.map((exercise) => exercise.name)
    : props.workout.exercises;

  function open() {
    const show = () => router.push('/session');
    if (props.resume) show();
    else beginWorkout(props.workout, show);
  }

  return (
    <Card style={styles.workout}>
      <Row style={styles.between}>
        <Heading>Today’s workout</Heading>
        <View style={styles.badge}>
          <ThemedText style={styles.badgeText}>{resume ? 'IN PROGRESS' : 'UP NEXT'}</ThemedText>
        </View>
      </Row>
      <View>
        <ThemedText style={styles.workoutName}>{workout.name}</ThemedText>
        <ThemedText type="small" themeColor="muted">
          {describeMuscles(exercises)}
        </ThemedText>
      </View>
      <Row style={styles.facts}>
        <Row>
          <Icon name="layers" size={16} />
          <ThemedText type="small">{count(exercises.length, 'exercise')}</ThemedText>
        </Row>
        <Row>
          <Icon name="clock" size={16} />
          <ThemedText type="small">
            ~{exercises.length * MINUTES_PER_EXERCISE} min
          </ThemedText>
        </Row>
      </Row>
      <Button label={resume ? 'Continue workout' : 'Start workout'} icon="arrow" onPress={open} />
    </Card>
  );
}

function DoneWorkout({ item }: { item: HistoryItem }) {
  return (
    <Card style={styles.workout}>
      <Row style={styles.between}>
        <Heading>{item.name}</Heading>
        <Row>
          <Icon name="check" size={14} color="accent" />
          <ThemedText type="small" themeColor="accent">
            Done
          </ThemedText>
        </Row>
      </Row>
      <ThemedText type="small" themeColor="muted">
        {count(groupByExercise(item.sets).length, 'exercise')} · {count(item.sets.length, 'set')}
        {item.workout ? ` · ${item.workout.minutes} min` : ''}
      </ThemedText>
      <Button
        secondary
        label="View details"
        onPress={() => router.push({ pathname: '/details', params: { id: item.id } })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  between: {
    justifyContent: 'space-between',
  },
  workout: {
    gap: 14,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Spacing.two,
    backgroundColor: Colors.raised,
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: 700,
  },
  workoutName: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: 700,
  },
  facts: {
    gap: Spacing.four,
  },
});
