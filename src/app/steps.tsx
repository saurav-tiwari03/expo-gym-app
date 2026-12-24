import { useState } from 'react';

import { Chart } from '@/components/chart';
import { StatRow } from '@/components/stat-row';
import { ThemedText } from '@/components/themed-text';
import { Card, Empty, Heading, Row, Screen, Segments } from '@/components/ui';
import { NumberField } from '@/components/number-field';
import { isSameDay, useNow } from '@/lib/dates';
import { getRangeLabel, inRange, RANGES, toBars, type Range } from '@/lib/ranges';
import { settings } from '@/lib/settings';
import { useSteps } from '@/lib/steps';

type Day = { steps: number };

const getAverage = (days: Day[]) =>
  Math.round(days.reduce((total, day) => total + day.steps, 0) / days.length);

export default function StepsScreen() {
  const now = useNow();
  const { stepGoal } = settings.useValue();
  const { entries, getSteps } = useSteps(now);
  const [range, setRange] = useState<Range>('Week');

  const shown = inRange(entries, range, now);
  const { points, ticks } = toBars(shown, range, now, getAverage);
  // Today isn't over yet, so it would pull the average down.
  const past = shown.filter((entry) => !isSameDay(entry.loggedAt, now));

  return (
    <Screen>
      <Card>
        <ThemedText type="small">Today</ThemedText>
        <Heading>{getSteps(now).toLocaleString()} steps</Heading>
        <Row>
        <NumberField
          label="Daily goal (steps)"
          value={stepGoal}
          min={100}
          max={100_000}
          onChange={(steps) => settings.update({ stepGoal: Math.round(steps) })}
        />
        </Row>
      </Card>
      <Segments options={RANGES} value={range} onChange={setRange} />
      {shown.length === 0 && <Empty>No steps {getRangeLabel(range)}.</Empty>}
      {shown.length > 0 && (
        <Card>
          <Heading>{range === '3M' || range === 'Year' ? 'Average steps a day' : 'Steps a day'}</Heading>
          <Chart
            key={range}
            kind="bar"
            points={points}
            ticks={ticks}
            goal={stepGoal}
            format={(value) => (value > 0 ? `${value.toLocaleString()} steps` : 'no steps')}
            summary={points
              .map(({ label, value }) => `${label}: ${value.toLocaleString()} steps`)
              .join(', ')}
          />
          {past.length > 0 && (
            <StatRow
              stats={[
                { label: 'a day', value: getAverage(past).toLocaleString() },
                { label: 'best day', value: Math.max(...shown.map((day) => day.steps)).toLocaleString() },
                {
                  label: 'goal reached',
                  value: `${past.filter((day) => day.steps >= stepGoal).length} of ${past.length}`,
                },
              ]}
            />
          )}
        </Card>
      )}
      <ThemedText type="small" themeColor="muted">
        Counted by your iPhone while you carry it, so steps from a watch aren’t included. The iPhone
        keeps 7 days. This app saves them each time you open Today, so open it at least once a week.
      </ThemedText>
    </Screen>
  );
}
