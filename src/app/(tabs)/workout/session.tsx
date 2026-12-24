import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ExercisePicture } from '@/components/exercise-picture';
import { HeaderMenu } from '@/components/header-menu';
import { LastTime } from '@/components/last-time';
import { NewBest } from '@/components/new-best';
import { RestTimer } from '@/components/rest-timer';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Icon, Row, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { confirmDiscard } from '@/lib/begin-workout';
import { useFindExercise } from '@/lib/exercises';
import { getNewBest } from '@/lib/progression';
import {
  getDoneSets,
  isSetValid,
  session,
  startRest,
  syncSession,
  updateSession,
  updateSets,
  type Session,
  type SessionSet,
} from '@/lib/session';
import { formatSet, workoutSets } from '@/lib/workouts';

export default function SessionScreen() {
  const active = session.useValue();
  useFocusEffect(syncSession);
  return active ? <ActiveSession active={active} /> : <NoSession />;
}

/** Discarding or saving a workout leaves this screen behind, so step back to where it started. */
function NoSession() {
  useFocusEffect(
    useCallback(() => {
      if (router.canGoBack()) router.back();
      else router.replace('/workout');
    }, [])
  );
  return null;
}

function ActiveSession({ active }: { active: Session }) {
  const { current, exercises } = active;
  const exercise = exercises[current];
  const info = useFindExercise()(exercise.name);
  const nextSet = exercise.sets.findIndex((set) => !set.done);
  const isLast = current === exercises.length - 1;
  const anyDone = getDoneSets(active).length > 0;
  const newBest = getNewBest(
    getDoneSets({ exercises: [exercise] }),
    workoutSets.useAll().filter((set) => set.exercise === exercise.name)
  );

  function goTo(index: number) {
    updateSession({ current: index });
  }

  function finish() {
    updateSession({ finishedAt: Date.now(), restEndsAt: null });
    router.push('/summary');
  }

  function editSet(index: number, changes: Partial<SessionSet>) {
    updateSets(current, (sets) => sets.map((set, i) => (i === index ? { ...set, ...changes } : set)));
  }

  function toggleSet(index: number) {
    const done = !exercise.sets[index].done;
    editSet(index, { done });
    if (done) startRest();
    Keyboard.dismiss();
  }

  function addSet() {
    updateSets(current, (sets) => [...sets, { weight: '', reps: '10', ...sets.at(-1), done: false }]);
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerTitle}>
              <ThemedText style={styles.headerName}>{active.name}</ThemedText>
              <ThemedText themeColor="muted" style={styles.headerCount}>
                Exercise {current + 1} of {exercises.length}
              </ThemedText>
            </View>
          ),
        }}
      />
      <HeaderMenu
        label="Workout options"
        actions={[
          { label: 'Finish workout', icon: 'check', disabled: !anyDone, onPress: finish },
          {
            label: 'Remove last set',
            icon: 'minus',
            disabled: exercise.sets.length < 2,
            onPress: () => updateSets(current, (sets) => sets.slice(0, -1)),
          },
          {
            label: 'Discard workout',
            icon: 'trash',
            destructive: true,
            onPress: () => confirmDiscard(active),
          },
        ]}
      />

      <View style={styles.figure}>
        <ExercisePicture name={exercise.name} />
      </View>

      <Row style={styles.between}>
        <View style={styles.grow}>
          <ThemedText style={styles.name}>{exercise.name}</ThemedText>
          <Row>
            {[info?.muscle, info?.kind].filter(Boolean).map((tag) => (
              <View key={tag} style={styles.tag}>
                <ThemedText style={styles.tagText}>{tag}</ThemedText>
              </View>
            ))}
          </Row>
        </View>
        <RestTimer endsAt={active.restEndsAt} />
      </Row>

      <LastTime
        name={exercise.name}
        sets={exercise.sets}
        onUse={(change) => updateSets(current, change)}
      />

      <Card style={styles.table}>
        <Row style={styles.tableRow}>
          <ThemedText type="small" style={styles.setColumn}>
            Set
          </ThemedText>
          <ThemedText type="small" style={styles.inputColumn}>
            Weight (kg)
          </ThemedText>
          <ThemedText type="small" style={styles.inputColumn}>
            Reps
          </ThemedText>
          <View style={styles.checkColumn} />
        </Row>
        {exercise.sets.map((set, index) => (
          <Row
            key={index}
            style={[styles.tableRow, styles.setRow, index === nextSet && styles.nextRow]}>
            <ThemedText style={styles.setColumn}>{index + 1}</ThemedText>
            <TextInput
              accessibilityLabel={`Set ${index + 1} weight in kg`}
              value={set.weight}
              onChangeText={(weight) => editSet(index, { weight })}
              placeholder="–"
              placeholderTextColor={Colors.muted}
              selectionColor={Colors.accent}
              keyboardType="decimal-pad"
              selectTextOnFocus
              style={[styles.inputColumn, styles.input]}
            />
            <TextInput
              accessibilityLabel={`Set ${index + 1} reps`}
              value={set.reps}
              onChangeText={(reps) => editSet(index, { reps })}
              placeholder="0"
              placeholderTextColor={Colors.muted}
              selectionColor={Colors.accent}
              keyboardType="number-pad"
              selectTextOnFocus
              style={[styles.inputColumn, styles.input]}
            />
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={`Set ${index + 1} done`}
              accessibilityState={{ checked: set.done, disabled: !isSetValid(set) }}
              disabled={!isSetValid(set)}
              onPress={() => toggleSet(index)}
              style={styles.checkColumn}>
              <View style={[styles.check, set.done && styles.checkDone]}>
                {set.done && <Icon name="check" size={13} color="onAccent" />}
              </View>
            </Pressable>
          </Row>
        ))}
        <Pressable accessibilityRole="button" onPress={addSet} style={styles.addSet}>
          <Icon name="add" size={14} color="accent" />
          <ThemedText type="small" themeColor="accent">
            Add set
          </ThemedText>
        </Pressable>
      </Card>

      {newBest && <NewBest text={formatSet(newBest)} />}

      {nextSet >= 0 ? (
        <Button
          label={`Complete set ${nextSet + 1}`}
          icon="check"
          disabled={!isSetValid(exercise.sets[nextSet])}
          onPress={() => toggleSet(nextSet)}
        />
      ) : isLast ? (
        <Button label="Finish workout" icon="check" onPress={finish} />
      ) : (
        <Button label="Next exercise" icon="arrow" onPress={() => goTo(current + 1)} />
      )}
      <Row>
        <Button
          secondary
          style={styles.grow}
          label="Previous"
          disabled={current === 0}
          onPress={() => goTo(current - 1)}
        />
        <Button
          secondary
          style={styles.grow}
          label="Skip"
          disabled={isLast || nextSet < 0}
          onPress={() => goTo(current + 1)}
        />
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  between: {
    justifyContent: 'space-between',
  },
  headerTitle: {
    alignItems: 'center',
  },
  headerName: {
    fontSize: 17,
    lineHeight: 21,
    fontWeight: 700,
  },
  headerCount: {
    fontSize: 12,
    lineHeight: 16,
  },
  figure: {
    alignItems: 'center',
  },
  name: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: 700,
    marginBottom: Spacing.one,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Spacing.two,
    backgroundColor: Colors.raised,
  },
  tagText: {
    fontSize: 12,
    lineHeight: 18,
  },
  table: {
    padding: 0,
    gap: 0,
    overflow: 'hidden',
  },
  tableRow: {
    minHeight: 40,
    paddingLeft: Spacing.two,
    gap: 0,
  },
  setRow: {
    minHeight: 48,
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
  nextRow: {
    backgroundColor: Colors.accentSoft,
  },
  setColumn: {
    width: 44,
    textAlign: 'center',
  },
  inputColumn: {
    flex: 1,
    minWidth: 0,
    textAlign: 'center',
  },
  input: {
    height: 48,
    padding: 0,
    fontSize: 17,
    fontWeight: 600,
    color: Colors.text,
  },
  checkColumn: {
    width: 56,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 2,
    borderColor: Colors.muted,
  },
  checkDone: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent,
  },
  addSet: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
});
