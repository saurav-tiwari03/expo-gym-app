import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { Chart } from '@/components/chart';
import { DateButton } from '@/components/date-button';
import { DayPicker } from '@/components/day-picker';
import { ExerciseHistory } from '@/components/exercise-history';
import { ExercisePicture } from '@/components/exercise-picture';
import { LastTime } from '@/components/last-time';
import { MuscleChips } from '@/components/muscle-chips';
import { NewBest } from '@/components/new-best';
import { SetTable } from '@/components/set-table';
import { StatRow } from '@/components/stat-row';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Empty, Heading, Row, Screen, Segments } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { getDaysAgo, isSameDay, useNow } from '@/lib/dates';
import { findBuiltIn, setOwnMuscle, useFindExercise } from '@/lib/exercises';
import { count } from '@/lib/numbers';
import { getNewBest } from '@/lib/progression';
import { getRangeLabel, inRange, RANGES, toLine, type Range } from '@/lib/ranges';
import { getDoneSets, getStartingSets, logExercise, type SessionSet } from '@/lib/session';
import {
  formatSet,
  getBestSet,
  getVolume,
  workoutSets,
  type WorkoutSet,
} from '@/lib/workouts';

const VIEWS = ['Log', 'History', 'Progress'] as const;

export default function ExerciseScreen() {
  /** `plan` is the name of the plan it was opened from. */
  const { name, plan } = useLocalSearchParams<{ name: string; plan?: string }>();
  const exercise = useFindExercise()(name);
  const isOwn = !findBuiltIn(name);
  const [pickingMuscle, setPickingMuscle] = useState(false);
  const [view, setView] = useState<(typeof VIEWS)[number]>('Log');
  // Kept here so looking at History doesn't clear what you typed or the day you picked.
  const [draft, setDraft] = useState(() => getStartingSets(workoutSets.get(), name, 0));
  const [daysAgo, setDaysAgo] = useState(0);
  const sets = workoutSets.useAll().filter((set) => set.exercise === name);

  function afterSave() {
    setDraft(getStartingSets(workoutSets.get(), name, 0));
    setDaysAgo(0);
    setView('History');
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />
      <View style={styles.picture}>
        <ExercisePicture name={name} size={190} />
        {isOwn ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => setPickingMuscle((picking) => !picking)}>
            <ThemedText type="small" themeColor="muted">
              {exercise && `${exercise.muscle} · `}
              <ThemedText type="small" themeColor="accent">
                {exercise ? 'Change muscle' : 'Choose its muscle'}
              </ThemedText>
            </ThemedText>
          </Pressable>
        ) : (
          <ThemedText type="small" themeColor="muted">
            {exercise && `${exercise.muscle} · ${exercise.kind}`}
          </ThemedText>
        )}
      </View>
      {pickingMuscle && (
        <Card>
          <MuscleChips
            selected={exercise?.muscle}
            onPick={(muscle) => {
              setOwnMuscle(name, muscle);
              setPickingMuscle(false);
            }}
          />
        </Card>
      )}
      <Segments options={VIEWS} value={view} onChange={setView} />
      {view === 'Log' && (
        <LogView
          name={name}
          plan={plan}
          draft={draft}
          daysAgo={daysAgo}
          onChange={setDraft}
          onPickDay={setDaysAgo}
          onSaved={afterSave}
        />
      )}
      {view === 'History' && <ExerciseHistory name={name} sets={sets} />}
      {view === 'Progress' && <ProgressView sets={sets} />}
    </Screen>
  );
}

function LogView({
  name,
  plan,
  draft,
  daysAgo,
  onChange,
  onPickDay,
  onSaved,
}: {
  name: string;
  plan?: string;
  draft: SessionSet[];
  daysAgo: number;
  onChange: (change: (sets: SessionSet[]) => SessionSet[]) => void;
  onPickDay: (daysAgo: number) => void;
  onSaved: () => void;
}) {
  const now = useNow();
  const [pickingDay, setPickingDay] = useState(false);
  const date = getDaysAgo(now, daysAgo);
  const done = getDoneSets({ exercises: [{ name, sets: draft }] });
  const newBest = getNewBest(
    done,
    workoutSets.useAll().filter((set) => set.exercise === name)
  );

  function save() {
    Keyboard.dismiss();
    logExercise(done, getDaysAgo(new Date(), daysAgo).getTime(), plan);
    onSaved();
  }

  return (
    <>
      <Row style={styles.between}>
        <Heading>Log this exercise</Heading>
        <DateButton
          date={date}
          now={now}
          onPress={() => setPickingDay((picking) => !picking)}
        />
      </Row>
      {pickingDay && (
        <DayPicker
          label="When did you train?"
          selected={date}
          onPick={(_, days) => {
            onPickDay(days);
            setPickingDay(false);
          }}
        />
      )}
      <LastTime name={name} sets={draft} onUse={onChange} />
      <Card style={styles.table}>
        <SetTable name={name} sets={draft} onChange={onChange} />
      </Card>
      {newBest && <NewBest text={formatSet(newBest)} />}
      <ThemedText type="small" themeColor="muted" style={styles.hint}>
        {done.length === 0
          ? 'Tick the sets you finished to save them.'
          : `${count(done.length, 'set')} ticked`}
      </ThemedText>
      <Button label="Save" icon="check" disabled={done.length === 0} onPress={save} />
    </>
  );
}

function ProgressView({ sets }: { sets: WorkoutSet[] }) {
  const now = useNow();
  const [range, setRange] = useState<Range>('Month');
  const best = getBestSet(sets);
  if (!best) return <Empty>Log this exercise to see your progress.</Empty>;

  const recent = inRange(sets, range, now);
  // Bodyweight exercises have no weight to compare, so those show reps.
  const usesWeight = best.weight > 0;
  const unit = usesWeight ? 'kg' : 'reps';
  const getValue = (set: WorkoutSet) => (usesWeight ? set.weight : set.reps);
  const daily = recent.filter(
    (set) => set === getBestSet(recent.filter((other) => isSameDay(other.loggedAt, set.loggedAt)))
  );
  const { points, ticks } = toLine(daily, range, now, getValue);

  return (
    <>
      <Segments options={RANGES} value={range} onChange={setRange} />
      <Card>
        <StatRow
          stats={[
            { label: 'Best set ever', value: formatSet(best) },
            { label: 'Sets', value: String(recent.length) },
            usesWeight
              ? { label: 'Kg lifted', value: Math.round(getVolume(recent)).toLocaleString() }
              : {
                  label: 'Reps',
                  value: recent.reduce((total, set) => total + set.reps, 0).toLocaleString(),
                },
          ]}
        />
      </Card>
      {points.length === 0 ? (
        <Empty>Not logged {getRangeLabel(range)}.</Empty>
      ) : (
        <Card>
          <Heading>{usesWeight ? 'Heaviest set (kg)' : 'Most reps in a set'}</Heading>
          <Chart
            key={range}
            kind="line"
            points={points}
            ticks={ticks}
            format={(value) => `${value} ${unit}`}
            summary={`From ${points[0].value} to ${points[points.length - 1].value} ${unit} ${getRangeLabel(range)}`}
          />
        </Card>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  picture: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  between: {
    justifyContent: 'space-between',
  },
  table: {
    gap: 0,
    paddingHorizontal: 0,
    paddingVertical: Spacing.two,
  },
  hint: {
    textAlign: 'center',
  },
});
