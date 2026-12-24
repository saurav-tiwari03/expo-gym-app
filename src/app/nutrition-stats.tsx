import { useState } from 'react';

import { Chart } from '@/components/chart';
import { StatRow } from '@/components/stat-row';
import { ThemedText } from '@/components/themed-text';
import { Card, Empty, Heading, Screen, Segments } from '@/components/ui';
import { useNow } from '@/lib/dates';
import { round } from '@/lib/numbers';
import { foods, getTotals, water } from '@/lib/nutrition';
import { getRangeLabel, inRange, RANGES, toBars, type Range } from '@/lib/ranges';
import { settings } from '@/lib/settings';

function countDays(entries: { loggedAt: number }[]) {
  return new Set(entries.map((entry) => new Date(entry.loggedAt).toDateString())).size;
}

export default function NutritionStatsScreen() {
  const now = useNow();
  const [range, setRange] = useState<Range>('Week');
  const goals = settings.useValue();
  const allFoods = foods.useAll();
  const eaten = inRange(allFoods, range, now);
  const drunk = inRange(water.useAll(), range, now);
  const days = countDays(eaten);
  const waterDays = countDays(drunk);
  const totals = getTotals(eaten);
  const average = (total: number) => Math.round(total / Math.max(days, 1)).toLocaleString();
  const litres =
    drunk.reduce((total, drink) => total + drink.ml, 0) / 1000 / Math.max(waterDays, 1);
  const { points, ticks } = toBars(
    allFoods,
    range,
    now,
    (entries) => getTotals(entries).kcal / countDays(entries)
  );

  return (
    <Screen>
      <Segments options={RANGES} value={range} onChange={setRange} />
      {days === 0 ? (
        <Empty>No food logged {getRangeLabel(range)}.</Empty>
      ) : (
        <>
          <Card>
            <Heading>Calories per day</Heading>
            <Chart
              key={range}
              kind="bar"
              points={points}
              ticks={ticks}
              goal={goals.kcal}
              format={(value) => (value > 0 ? `${Math.round(value).toLocaleString()} kcal` : 'not logged')}
              summary={`${average(totals.kcal)} kcal a day on average ${getRangeLabel(range)}`}
            />
            <ThemedText type="small" themeColor="muted">
              The dashed line is your {goals.kcal.toLocaleString()} kcal goal.
            </ThemedText>
          </Card>
          <Card>
            <Heading>Daily average</Heading>
            <StatRow
              stats={[
                { label: `of ${goals.kcal.toLocaleString()} kcal`, value: average(totals.kcal) },
                { label: `of ${goals.protein} g protein`, value: `${average(totals.protein)} g` },
              ]}
            />
            <StatRow
              stats={[
                { label: `of ${goals.carbs} g carbs`, value: `${average(totals.carbs)} g` },
                { label: `of ${goals.fat} g fat`, value: `${average(totals.fat)} g` },
              ]}
            />
            <ThemedText type="small" themeColor="muted">
              From {days} {days === 1 ? 'day' : 'days'} with food logged.
            </ThemedText>
          </Card>
        </>
      )}
      {waterDays > 0 && (
        <Card>
          <Heading>Water</Heading>
          <StatRow
            stats={[
              {
                label: `a day, of ${round(goals.waterMl / 1000, 1)} L`,
                value: `${round(litres, 1)} L`,
              },
            ]}
          />
        </Card>
      )}
    </Screen>
  );
}
