import { router } from 'expo-router';

import { Chart } from '@/components/chart';
import { StatRow } from '@/components/stat-row';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading } from '@/components/ui';
import { isSameDay, useNow } from '@/lib/dates';
import { foods, getTotals, type Food } from '@/lib/nutrition';
import { inRange, toBars } from '@/lib/ranges';
import { settings } from '@/lib/settings';

/** How far from the goal still counts as on target. */
const TOLERANCE = 0.1;

/** Calories for the last 7 days against the goal. Hidden until something is logged. */
export function NutritionWeek() {
  const now = useNow();
  const goals = settings.useValue();
  const week = inRange(foods.useAll(), 'Week', now);
  if (week.length === 0) return null;

  const { points, ticks } = toBars(week, 'Week', now, (items) => getTotals(items).kcal);

  // Today isn't over yet, so it would pull the averages down.
  const byDay = new Map<string, Food[]>();
  for (const food of week.filter((item) => !isSameDay(item.loggedAt, now))) {
    const key = new Date(food.loggedAt).toDateString();
    byDay.set(key, [...(byDay.get(key) ?? []), food]);
  }
  const days = [...byDay.values()].map(getTotals);
  const average = (key: 'kcal' | 'protein') =>
    Math.round(days.reduce((total, day) => total + day[key], 0) / days.length).toLocaleString();
  const onTarget = days.filter(
    (day) => Math.abs(day.kcal - goals.kcal) <= goals.kcal * TOLERANCE
  ).length;

  return (
    <Card>
      <Heading>Last 7 days</Heading>
      <Chart
        kind="bar"
        points={points}
        ticks={ticks}
        goal={goals.kcal}
        format={(value) => (value > 0 ? `${value.toLocaleString()} kcal` : 'not logged')}
        summary={points
          .map(({ label, value }) => `${label}: ${value > 0 ? `${value} kcal` : 'not logged'}`)
          .join(', ')}
      />
      {days.length > 0 && (
        <StatRow
          stats={[
            { label: 'kcal a day', value: average('kcal') },
            { label: 'protein a day', value: `${average('protein')} g` },
            { label: 'days on target', value: `${onTarget} of ${days.length}` },
          ]}
        />
      )}
      <ThemedText type="small" themeColor="muted">
        The dashed line is your {goals.kcal.toLocaleString()} kcal goal.
        {days.length > 0 &&
          ' On target means within 10% of it. Averages count days with food logged, without today.'}
      </ThemedText>
      <Button secondary label="See all stats" onPress={() => router.push('/nutrition-stats')} />
    </Card>
  );
}
