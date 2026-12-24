import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, Icon, Row, type IconName } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { formatShortDay, getDaysAgo, useNow } from '@/lib/dates';
import { foods } from '@/lib/nutrition';
import { settings } from '@/lib/settings';
import { useSteps } from '@/lib/steps';
import { getWeek, isEmptyWeek, type Week } from '@/lib/weekly';
import { weights } from '@/lib/weight';
import { formatSet, workouts, workoutSets } from '@/lib/workouts';

/** Reads a week's numbers from everything saved. */
export function useWeek() {
  const now = useNow();
  const { getSteps } = useSteps(now);
  const data = {
    workouts: workouts.useAll(),
    sets: workoutSets.useAll(),
    foods: foods.useAll(),
    weights: weights.useAll(),
    getSteps,
  };
  return { now, getWeek: (date: Date) => getWeek(date, data) };
}

/** On Sundays this week, and on Mondays the week that just ended. */
export function WeekCard() {
  const { now, getWeek } = useWeek();
  const weekday = now.getDay();
  if (weekday > 1) return null;
  const week = getWeek(getDaysAgo(now, weekday));
  if (isEmptyWeek(week)) return null;
  return (
    <WeekSummary week={week} title={weekday === 0 ? 'Your week' : 'Last week'}>
      <Button secondary label="See earlier weeks" onPress={() => router.push('/weekly')} />
    </WeekSummary>
  );
}

export function WeekSummary({
  week,
  title,
  children,
}: {
  week: Week;
  title: string;
  children?: ReactNode;
}) {
  const { trainingDays, protein, kcal, stepGoal } = settings.useValue();
  const show = (value: number | null, unit = '') =>
    value === null ? '–' : `${Math.round(value).toLocaleString()}${unit}`;
  const { weightChange } = week;
  const rows: { icon: IconName; label: string; value: string; detail: string }[] = [
    {
      icon: 'dumbbell',
      label: 'Workouts',
      value: String(week.workouts),
      detail: `Goal ${trainingDays}`,
    },
    {
      icon: 'protein',
      label: 'Average protein',
      value: show(week.protein, ' g'),
      detail: `Goal ${protein} g`,
    },
    {
      icon: 'flame',
      label: 'Average calories',
      value: show(week.kcal),
      detail: `Goal ${kcal.toLocaleString()}`,
    },
    {
      icon: 'trend',
      label: 'Average steps',
      value: show(week.steps),
      detail: `Goal ${stepGoal.toLocaleString()}`,
    },
    {
      icon: 'weight',
      label: 'Weight',
      value: week.kg === null ? '–' : `${week.kg} kg`,
      detail:
        weightChange === null
          ? 'No change to show'
          : weightChange === 0
            ? 'No change'
            : `${weightChange > 0 ? '↑' : '↓'} ${Math.abs(weightChange)} kg`,
    },
  ];

  return (
    <Card>
      <View>
        <Heading>{title}</Heading>
        <ThemedText type="small" themeColor="muted">
          {formatShortDay(week.days[0])} – {formatShortDay(week.days[6])}
        </ThemedText>
      </View>
      <View>
        {rows.map(({ icon, label, value, detail }, index) => (
          <Row key={label} style={[styles.row, index > 0 && styles.divider]}>
            <Icon name={icon} size={18} color="accent" />
            <ThemedText style={styles.grow}>{label}</ThemedText>
            <View style={styles.numbers}>
              <ThemedText style={styles.value}>{value}</ThemedText>
              <ThemedText themeColor="muted" style={styles.detail}>
                {detail}
              </ThemedText>
            </View>
          </Row>
        ))}
      </View>
      {week.bests.map((best) => (
        <Row key={best.id}>
          <Icon name="trophy" size={16} color="trophy" />
          <ThemedText type="small" style={styles.grow}>
            {best.exercise}
          </ThemedText>
          <ThemedText type="smallBold">{formatSet(best)}</ThemedText>
        </Row>
      ))}
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  row: {
    minHeight: 54,
    gap: 12,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
  numbers: {
    alignItems: 'flex-end',
  },
  value: {
    lineHeight: 21,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  detail: {
    fontSize: 13,
    lineHeight: 18,
  },
});
