import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Empty, Heading, Icon, Row, Screen, type IconName } from '@/components/ui';
import { WorkoutSets } from '@/components/workout-sets';
import { Colors, Spacing } from '@/constants/theme';
import { round } from '@/lib/numbers';
import { formatSet } from '@/lib/workouts';
import { saveSession, session, summarize, type Session } from '@/lib/session';

export default function SummaryScreen() {
  // Kept, so the page doesn't change while it slides away after saving.
  const [active] = useState(session.get);
  if (active) return <Summary active={active} />;
  return (
    <Screen>
      <Empty>No workout to save.</Empty>
      <Button label="Back to Today" onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}

function Summary({ active }: { active: Session }) {
  const [showDetails, setShowDetails] = useState(false);
  const [{ sets, minutes, exercises, kcal, overload, bests }] = useState(() => summarize(active));
  const stats: { icon: IconName; value: number; label: string }[] = [
    { icon: 'dumbbell', value: exercises, label: 'Exercises' },
    { icon: 'layers', value: sets.length, label: 'Total sets' },
    { icon: 'flame', value: kcal, label: 'Est. calories' },
  ];

  function save() {
    router.dismissTo('/');
    saveSession();
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <Row>
              <ThemedText style={styles.title}>Workout complete</ThemedText>
              <Icon name="check" size={18} color="accent" />
            </Row>
          ),
        }}
      />
      <Card>
        <View style={styles.hero}>
          <Confetti />
          <Icon name="trophy" size={64} color="trophy" />
          <ThemedText style={styles.name}>{active.name}</ThemedText>
          <ThemedText type="small" themeColor="muted">
            Completed in <ThemedText type="smallBold">{minutes} min</ThemedText>
          </ThemedText>
        </View>
        <Row style={styles.stats}>
          {stats.map(({ icon, value, label }, index) => (
            <View key={label} style={[styles.stat, index > 0 && styles.statDivider]}>
              <Icon name={icon} size={22} color="accent" />
              <ThemedText style={styles.value}>{value}</ThemedText>
              <ThemedText themeColor="muted" style={styles.label}>
                {label}
              </ThemedText>
            </View>
          ))}
        </Row>
      </Card>

      {bests.length > 0 && (
        <Card>
          <Heading>New personal bests</Heading>
          {bests.map((best) => (
            <Row key={best.exercise}>
              <Icon name="trophy" size={18} color="trophy" />
              <ThemedText style={styles.grow}>{best.exercise}</ThemedText>
              <ThemedText type="smallBold">{formatSet(best)}</ThemedText>
            </Row>
          ))}
        </Card>
      )}

      <Card>
        <Heading>Performance</Heading>
        <Row style={styles.performance}>
          <Icon name="trend" size={22} color="accent" />
          <View style={styles.grow}>
            <ThemedText style={styles.label}>Progressive overload</ThemedText>
            <ThemedText themeColor="muted" style={styles.label}>
              {overload === null
                ? `Nothing to compare yet. Your next ${active.name} will show the change.`
                : `Total volume vs last ${active.name}`}
            </ThemedText>
          </View>
          {overload !== null && (
            <ThemedText themeColor={overload >= 0 ? 'accent' : 'muted'} style={styles.change}>
              {overload >= 0 ? '+' : ''}
              {round(overload, 1)}%
            </ThemedText>
          )}
        </Row>
      </Card>

      {showDetails && <WorkoutSets sets={sets} />}
      <View style={styles.buttons}>
        <Button label="Save workout" disabled={sets.length === 0} onPress={save} />
        <Button
          secondary
          label={showDetails ? 'Hide details' : 'View details'}
          onPress={() => setShowDetails((show) => !show)}
        />
      </View>
    </Screen>
  );
}

const CONFETTI = [
  { left: '16%', top: 34, color: Colors.accent },
  { left: '24%', top: 8, color: Colors.carbs },
  { left: '30%', top: 48, color: Colors.protein },
  { left: '67%', top: 46, color: Colors.carbs },
  { left: '74%', top: 10, color: Colors.accent },
  { left: '82%', top: 36, color: Colors.fat },
] as const;

function Confetti() {
  return CONFETTI.map(({ left, top, color }, index) => (
    <View
      key={left}
      style={[
        styles.confetti,
        { left, top, backgroundColor: color, transform: [{ rotate: `${index * 35}deg` }] },
      ]}
    />
  ));
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  hero: {
    alignItems: 'center',
    paddingTop: Spacing.two,
  },
  confetti: {
    position: 'absolute',
    width: 9,
    height: 5,
    borderRadius: 1,
  },
  name: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: 700,
    marginTop: Spacing.two,
  },
  stats: {
    gap: 0,
    paddingTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: Colors.raised,
  },
  value: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
  },
  performance: {
    gap: 12,
  },
  change: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  buttons: {
    gap: 12,
    paddingTop: Spacing.three,
  },
});
