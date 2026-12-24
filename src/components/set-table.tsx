import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, Row } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { isSetValid, type SessionSet } from '@/lib/session';

/** Weight, reps and a tick for each set of a finished exercise. */
export function SetTable({
  name,
  sets,
  onChange,
  removable,
}: {
  name: string;
  sets: SessionSet[];
  onChange: (change: (sets: SessionSet[]) => SessionSet[]) => void;
  /** For sets already saved: a cross to remove each one instead of a tick. */
  removable?: boolean;
}) {
  function edit(index: number, changes: Partial<SessionSet>) {
    onChange((all) => all.map((set, i) => (i === index ? { ...set, ...changes } : set)));
  }

  return (
    <View>
      <Row style={styles.setRow}>
        <ThemedText style={[styles.setColumn, styles.columnTitle]}>Set</ThemedText>
        <ThemedText style={[styles.column, styles.columnTitle]}>Weight (kg)</ThemedText>
        <ThemedText style={[styles.column, styles.columnTitle]}>Reps</ThemedText>
        <View style={styles.checkColumn} />
      </Row>
      {sets.map((set, index) => {
        const valid = isSetValid(set);
        return (
          <Row key={index} style={styles.setRow}>
            <ThemedText style={styles.setColumn}>{index + 1}</ThemedText>
            <TextInput
              accessibilityLabel={`${name} set ${index + 1} weight in kg`}
              value={set.weight}
              onChangeText={(weight) => edit(index, { weight })}
              placeholder="–"
              placeholderTextColor={Colors.muted}
              selectionColor={Colors.accent}
              keyboardType="decimal-pad"
              selectTextOnFocus
              style={[styles.column, styles.input]}
            />
            <TextInput
              accessibilityLabel={`${name} set ${index + 1} reps`}
              value={set.reps}
              onChangeText={(reps) => edit(index, { reps })}
              placeholder="0"
              placeholderTextColor={Colors.muted}
              selectionColor={Colors.accent}
              keyboardType="number-pad"
              selectTextOnFocus
              style={[styles.column, styles.input]}
            />
            {removable ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove set ${index + 1}`}
                disabled={sets.length === 1}
                onPress={() => onChange((all) => all.filter((_, i) => i !== index))}
                style={[styles.checkColumn, sets.length === 1 && styles.disabled]}>
                <Icon name="close" size={14} color="muted" />
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={`${name} set ${index + 1} done`}
                accessibilityState={{ checked: set.done && valid, disabled: !valid }}
                disabled={!valid}
                onPress={() => edit(index, { done: !set.done })}
                style={styles.checkColumn}>
                <View style={[styles.check, set.done && valid && styles.checkDone]}>
                  {set.done && valid && <Icon name="check" size={14} color="onAccent" />}
                </View>
              </Pressable>
            )}
          </Row>
        );
      })}
      <Row style={styles.setActions}>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            onChange((all) => [...all, { weight: '', reps: '10', ...all.at(-1), done: false }])
          }
          style={styles.setAction}>
          <ThemedText type="small" themeColor="accent">
            Add set
          </ThemedText>
        </Pressable>
        {!removable && sets.length > 1 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => onChange((all) => all.slice(0, -1))}
            style={styles.setAction}>
            <ThemedText type="small" themeColor="muted">
              Remove last set
            </ThemedText>
          </Pressable>
        )}
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  setRow: {
    gap: 12,
    paddingLeft: Spacing.two,
    marginBottom: 6,
  },
  setColumn: {
    width: 36,
    textAlign: 'center',
    fontWeight: 600,
  },
  column: {
    flex: 1,
    minWidth: 0,
    textAlign: 'center',
  },
  columnTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 500,
    color: Colors.muted,
  },
  input: {
    height: 44,
    padding: 0,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: Colors.raised,
    backgroundColor: Colors.background,
    fontSize: 17,
    fontWeight: 600,
    color: Colors.text,
  },
  checkColumn: {
    width: 48,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    borderWidth: 2,
    borderColor: Colors.muted,
  },
  checkDone: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent,
  },
  disabled: {
    opacity: 0.3,
  },
  setActions: {
    justifyContent: 'center',
    gap: Spacing.three,
  },
  setAction: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
});
