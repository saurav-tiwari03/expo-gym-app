import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DateButton } from '@/components/date-button';
import { DayChips } from '@/components/day-picker';
import { SetRows, SetsCard, SetsEditor, type EditedSet } from '@/components/sets-editor';
import { ThemedText } from '@/components/themed-text';
import { Empty, Heading } from '@/components/ui';
import { confirmDelete } from '@/lib/confirm';
import { formatDay, formatRecentDay, formatShortDay, isSameDay, useNow } from '@/lib/dates';
import { count } from '@/lib/numbers';
import { logExercise } from '@/lib/session';
import {
  getBestSet,
  getHistory,
  getVolume,
  removeSets,
  replaceSets,
  workouts,
  type HistoryItem,
  type WorkoutSet,
} from '@/lib/workouts';

/** A card for each day an exercise was trained. Tap one to change its sets. */
export function ExerciseHistory({ name, sets }: { name: string; sets: WorkoutSet[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const history = getHistory(workouts.useAll(), sets).filter((item) => item.sets.length > 0);
  const best = getBestSet(sets);

  if (history.length === 0) return <Empty>You haven’t logged this exercise yet.</Empty>;
  return history.map((item) =>
    item.id === editing ? (
      <EditDay key={item.id} name={name} item={item} onClose={() => setEditing(null)} />
    ) : (
      <SetsCard
        key={item.id}
        header={<DayTitle item={item} />}
        onPress={() => setEditing(item.id)}>
        <SetRows sets={item.sets} bestId={best?.id} />
        <Totals sets={item.sets} />
      </SetsCard>
    )
  );
}

function Totals({ sets }: { sets: WorkoutSet[] }) {
  const volume = Math.round(getVolume(sets));
  return (
    <ThemedText type="small" themeColor="muted">
      {count(sets.length, 'set')}
      {volume > 0 && ` · ${volume.toLocaleString()} kg lifted`}
    </ThemedText>
  );
}

function DayTitle({ item }: { item: HistoryItem }) {
  const now = useNow();
  const recent = formatRecentDay(item.loggedAt, now);
  const isRecent = recent !== formatShortDay(item.loggedAt);
  const details = [isRecent && formatShortDay(item.loggedAt), item.workout && item.name];
  return (
    <View style={styles.grow}>
      <Heading>{isRecent ? recent : formatDay(item.loggedAt)}</Heading>
      {details.some(Boolean) && (
        <ThemedText type="small" themeColor="muted">
          {details.filter(Boolean).join(' · ')}
        </ThemedText>
      )}
    </View>
  );
}

function EditDay({
  name,
  item,
  onClose,
}: {
  name: string;
  item: HistoryItem;
  onClose: () => void;
}) {
  const now = useNow();
  const [day, setDay] = useState(() => new Date(item.loggedAt));
  const [pickingDay, setPickingDay] = useState(false);

  function save(sets: EditedSet[]) {
    if (isSameDay(day, item.loggedAt)) {
      replaceSets(item.sets, sets);
    } else {
      // Only this exercise moves. It joins the same plan's workout on the new day.
      logExercise(
        sets.map((set) => ({ ...set, exercise: name })),
        day.getTime(),
        item.workout?.name
      );
      removeSets(item.sets);
    }
  }

  return (
    <SetsEditor
      name={name}
      sets={item.sets}
      header={
        <DateButton date={day} now={now} onPress={() => setPickingDay((picking) => !picking)} />
      }
      deleteLabel="Delete this day"
      onDelete={() =>
        confirmDelete(`${name}, ${formatDay(item.loggedAt)}`, () => removeSets(item.sets))
      }
      onSave={save}
      onClose={onClose}>
      {pickingDay && (
        <DayChips
          label="Move to"
          selected={day}
          onPick={(date) => {
            setDay(date);
            setPickingDay(false);
          }}
        />
      )}
    </SetsEditor>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
});
