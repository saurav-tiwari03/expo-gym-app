import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Icon, Row } from '@/components/ui';
import { formatRecentDay, useNow } from '@/lib/dates';
import { applySuggestion, getSuggestion } from '@/lib/progression';
import { getLastSets, type SessionSet } from '@/lib/session';
import { formatSet, workoutSets } from '@/lib/workouts';

/** What you did last time, and what to try now. Hidden for an exercise you haven't logged. */
export function LastTime({
  name,
  sets,
  onUse,
}: {
  name: string;
  sets: SessionSet[];
  /** Fills the sets you haven't ticked with the suggestion. */
  onUse: (change: (sets: SessionSet[]) => SessionSet[]) => void;
}) {
  const now = useNow();
  const last = getLastSets(workoutSets.useAll(), name);
  if (last.length === 0) return null;
  const suggestion = getSuggestion(name, last);
  const changes = applySuggestion(sets, suggestion).some((set, index) => set !== sets[index]);

  return (
    <Card style={styles.card}>
      <ThemedText type="small" themeColor="muted">
        Last time, {formatRecentDay(last[0].loggedAt, now)}: {last.map(formatSet).join(', ')}
      </ThemedText>
      <Row>
        <Icon name="trend" size={18} color="accent" />
        <View style={styles.grow}>
          <ThemedText type="smallBold">Try {formatSet(suggestion)}</ThemedText>
        </View>
        {changes && (
          <Button
            secondary
            label="Use"
            onPress={() => onUse((all) => applySuggestion(all, suggestion))}
            style={styles.use}
          />
        )}
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
  },
  grow: {
    flex: 1,
  },
  use: {
    minHeight: 44,
    paddingVertical: 0,
  },
});
