import { router } from 'expo-router';
import { useState } from 'react';

import { Chart } from '@/components/chart';
import { StatRow } from '@/components/stat-row';
import { Card, Empty, Heading, LinkRow, List, Screen, Segments } from '@/components/ui';
import { formatShortDay, useNow } from '@/lib/dates';
import { getRangeLabel, inRange, RANGES, toBars, type Range } from '@/lib/ranges';
import {
  formatSet,
  getBestSet,
  getHistory,
  getVolume,
  groupByExercise,
  workouts,
  workoutSets,
} from '@/lib/workouts';

export default function PerformanceScreen() {
  const now = useNow();
  const [range, setRange] = useState<Range>('Month');
  const sets = workoutSets.useAll();
  const history = inRange(getHistory(workouts.useAll(), sets), range, now);
  const recent = inRange(sets, range, now);
  const { points, ticks } = toBars(sets, range, now, getVolume);
  const minutes = history.reduce((total, item) => total + (item.workout?.minutes ?? 0), 0);

  const best = groupByExercise(sets).map((group) => ({
    exercise: group.exercise,
    set: getBestSet(group.sets) ?? group.sets[0],
    mostReps: group.sets.reduce((top, set) => (set.reps > top.reps ? set : top)),
  }));

  return (
    <Screen>
      <Segments options={RANGES} value={range} onChange={setRange} />
      <Card>
        <StatRow
          stats={[
            { label: 'Workouts', value: String(history.length) },
            { label: 'Sets', value: String(recent.length) },
            { label: 'Minutes', value: minutes.toLocaleString() },
          ]}
        />
      </Card>
      {recent.length === 0 ? (
        <Empty>No workouts {getRangeLabel(range)}.</Empty>
      ) : (
        <Card>
          <Heading>Weight lifted (kg)</Heading>
          <Chart
            key={range}
            kind="bar"
            points={points}
            ticks={ticks}
            format={(value) => `${Math.round(value).toLocaleString()} kg`}
            summary={`${Math.round(getVolume(recent)).toLocaleString()} kg lifted ${getRangeLabel(range)}`}
          />
        </Card>
      )}
      {best.length > 0 && (
        <>
          <Heading>Personal bests</Heading>
          <List>
            {best.map(({ exercise, set, mostReps }) => (
              <LinkRow
                key={exercise}
                icon="trophy"
                iconColor="trophy"
                title={exercise}
                detail={[
                  formatShortDay(set.loggedAt),
                  mostReps.reps > set.reps && `Most reps: ${formatSet(mostReps)}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                value={formatSet(set)}
                onPress={() =>
                  router.push({ pathname: '/exercise', params: { name: exercise } })
                }
              />
            ))}
          </List>
        </>
      )}
    </Screen>
  );
}
