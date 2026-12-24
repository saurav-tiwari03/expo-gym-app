import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { DateButton } from '@/components/date-button';
import { DayPicker } from '@/components/day-picker';
import { PlanHeader } from '@/components/plan-header';
import { SetTable } from '@/components/set-table';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Icon, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { getDaysAgo, useNow } from '@/lib/dates';
import { entry, saveEntry, setEntryDay, updateEntrySets, type LogEntry } from '@/lib/entry';
import { describeMuscles } from '@/lib/exercises';
import { count } from '@/lib/numbers';
import { getDoneSets, isSetValid, type SessionExercise, type SessionSet } from '@/lib/session';
import { afterSlide } from '@/lib/workout-flow';

export default function EntryScreen() {
  const current = entry.useValue();
  return current && <EntryForm current={current} />;
}

function EntryForm({ current }: { current: LogEntry }) {
  const now = useNow();
  const [open, setOpen] = useState<number | null>(0);
  const [pickingDay, setPickingDay] = useState(false);
  const { name, exercises, daysAgo } = current;
  const date = getDaysAgo(now, daysAgo);
  const done = getDoneSets(current).length;

  function save() {
    Keyboard.dismiss();
    router.dismissTo('/log');
    afterSlide(saveEntry);
  }

  return (
    <Screen>
      <PlanHeader
        name={name}
        detail={describeMuscles(exercises.map((exercise) => exercise.name))}
        right={
          <DateButton date={date} now={now} onPress={() => setPickingDay((picking) => !picking)} />
        }
      />
      {pickingDay && (
        <DayPicker
          label="When did you train?"
          selected={date}
          onPick={(_, days) => {
            setEntryDay(days);
            setPickingDay(false);
          }}
        />
      )}

      {exercises.map((exercise, index) => (
        <ExerciseCard
          key={exercise.name}
          exercise={exercise}
          open={index === open}
          onToggle={() => setOpen(index === open ? null : index)}
          onChange={(change) => updateEntrySets(index, change)}
        />
      ))}

      <ThemedText type="small" themeColor="muted" style={styles.hint}>
        {done === 0 ? 'Tick the sets you finished to save them.' : `${count(done, 'set')} ticked`}
      </ThemedText>
      <Button label="Save Workout" icon="check" disabled={done === 0} onPress={save} />
    </Screen>
  );
}

function ExerciseCard({
  exercise: { name, sets },
  open,
  onToggle,
  onChange,
}: {
  exercise: SessionExercise;
  open: boolean;
  onToggle: () => void;
  onChange: (change: (sets: SessionSet[]) => SessionSet[]) => void;
}) {
  const done = sets.filter((set) => set.done && isSetValid(set)).length;

  return (
    <Card style={styles.exercise}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={styles.exerciseHead}>
        <ThemedText style={styles.exerciseName}>{name}</ThemedText>
        {done > 0 && (
          <ThemedText type="small" themeColor="accent">
            {done}/{sets.length}
          </ThemedText>
        )}
        <Icon name={open ? 'chevronUp' : 'chevronDown'} size={16} />
      </Pressable>
      {open && (
        <View style={styles.table}>
          <SetTable name={name} sets={sets} onChange={onChange} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  hint: {
    textAlign: 'center',
  },
  exercise: {
    padding: 0,
    gap: 0,
    borderRadius: 16,
    overflow: 'hidden',
  },
  exerciseHead: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.three,
  },
  exerciseName: {
    flex: 1,
    fontWeight: 700,
  },
  table: {
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
    paddingTop: Spacing.two,
  },
});
