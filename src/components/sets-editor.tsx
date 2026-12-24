import { useState, type ReactNode } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { SetTable } from '@/components/set-table';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Icon, Row, type IconName } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { count, parseNumber } from '@/lib/numbers';
import { isSetValid, type SessionSet } from '@/lib/session';
import type { WorkoutSet } from '@/lib/workouts';

export type EditedSet = Pick<WorkoutSet, 'weight' | 'reps'>;

/** Saved sets, one per line. */
export function SetRows({ sets, bestId }: { sets: WorkoutSet[]; bestId?: string }) {
  return (
    <View>
      {sets.map((set, index) => (
        <Row key={set.id} style={[styles.set, index > 0 && styles.divider]}>
          <ThemedText themeColor="muted" style={styles.number}>
            {index + 1}
          </ThemedText>
          <ThemedText style={styles.value}>
            {set.weight > 0 ? `${set.weight} kg` : 'Bodyweight'}
          </ThemedText>
          {set.id === bestId && (
            <View style={styles.best}>
              <Icon name="trophy" size={12} color="trophy" />
              <ThemedText style={styles.bestText}>Best</ThemedText>
            </View>
          )}
          <ThemedText style={styles.reps}>{count(set.reps, 'rep')}</ThemedText>
        </Row>
      ))}
    </View>
  );
}

/** A round icon for the corner of a card. */
export function RoundIcon({ name }: { name: IconName }) {
  return (
    <View style={styles.round}>
      <Icon name={name} size={16} />
    </View>
  );
}

/** A card of saved sets that opens for editing when you tap it. */
export function SetsCard({
  header,
  children,
  onPress,
}: {
  header: ReactNode;
  children: ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Edits these sets"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.card}>
        <Row>
          {header}
          <RoundIcon name="edit" />
        </Row>
        {children}
      </Card>
    </Pressable>
  );
}

/** Changes the saved sets of one exercise. Nothing is saved until you tap Save. */
export function SetsEditor({
  name,
  sets,
  header,
  children,
  deleteLabel,
  onDelete,
  onSave,
  onClose,
}: {
  name: string;
  sets: WorkoutSet[];
  header: ReactNode;
  /** Shown between the header and the sets. */
  children?: ReactNode;
  deleteLabel: string;
  onDelete: () => void;
  onSave: (sets: EditedSet[]) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<SessionSet[]>(() =>
    sets.map((set) => ({
      weight: set.weight > 0 ? String(set.weight) : '',
      reps: String(set.reps),
      done: true,
    }))
  );

  function save() {
    Keyboard.dismiss();
    onSave(
      draft.map((set) => ({ weight: parseNumber(set.weight, 0), reps: parseNumber(set.reps) }))
    );
    onClose();
  }

  return (
    <Card style={[styles.card, styles.editing]}>
      <Row style={styles.between}>
        {header}
        <Pressable accessibilityRole="button" accessibilityLabel={deleteLabel} onPress={onDelete}>
          <RoundIcon name="trash" />
        </Pressable>
      </Row>
      {children}
      <View style={styles.table}>
        <SetTable removable name={name} sets={draft} onChange={setDraft} />
      </View>
      <Row>
        <Button secondary label="Cancel" onPress={onClose} style={styles.grow} />
        <Button
          label="Save"
          icon="check"
          disabled={!draft.every(isSetValid)}
          onPress={save}
          style={styles.grow}
        />
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  between: {
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.75,
  },
  card: {
    gap: 12,
  },
  editing: {
    borderColor: Colors.accent,
  },
  round: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: Colors.raised,
  },
  set: {
    minHeight: 44,
    gap: Spacing.two,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
  number: {
    width: 28,
  },
  value: {
    fontSize: 17,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  reps: {
    marginLeft: 'auto',
    fontVariant: ['tabular-nums'],
  },
  best: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: Colors.raised,
  },
  bestText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: 600,
  },
  table: {
    marginHorizontal: -Spacing.two,
  },
});
