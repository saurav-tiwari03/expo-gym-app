import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chart } from '@/components/chart';
import { MuscleRecency } from '@/components/muscle-recency';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, Icon, LinkRow, List, Row, Screen, Segments } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { formatRecentDay, useNow } from '@/lib/dates';
import { measurements, PARTS } from '@/lib/measurements';
import { round } from '@/lib/numbers';
import { getRangeLabel, RANGES, toLine, type Range } from '@/lib/ranges';
import { weights } from '@/lib/weight';
import { openWeightSheet } from '@/lib/weight-sheet';

export default function BodyScreen() {
  const [range, setRange] = useState<Range>('Week');
  return (
    <Screen title="Body">
      <MuscleRecency />
      <Segments options={RANGES} value={range} onChange={setRange} />
      <WeightCard range={range} />
      <List>
        <LinkRow
          icon="camera"
          iconColor="accent"
          title="Progress photos"
          detail="Front, side and back"
          onPress={() => router.push('/progress-photos')}
        />
        <LinkRow
          icon="calendar"
          iconColor="accent"
          title="Weekly summary"
          detail="Workouts, protein, steps and weight"
          onPress={() => router.push('/weekly')}
        />
      </List>
      <Heading>Measurements</Heading>
      <Measurements />
    </Screen>
  );
}

function Measurements() {
  const all = measurements.useAll();
  return (
    <List>
      {PARTS.map((part) => {
        const entries = all.filter((entry) => entry.part === part);
        const latest = entries.at(-1);
        const change = latest ? round(latest.cm - entries[0].cm, 1) : 0;
        return (
          <LinkRow
            key={part}
            icon="ruler"
            iconColor="accent"
            title={part}
            detail={
              entries.length > 1
                ? `${change > 0 ? '+' : ''}${change} cm since you started`
                : latest
                  ? formatRecentDay(latest.loggedAt, new Date())
                  : 'Tap to add'
            }
            value={latest ? `${latest.cm} cm` : undefined}
            onPress={() => router.push({ pathname: '/measurements', params: { part } })}
          />
        );
      })}
    </List>
  );
}

function WeightCard({ range }: { range: Range }) {
  const now = useNow();
  const all = weights.useAll();
  const latest = all.at(-1);
  const { points, ticks } = toLine(all, range, now, (entry) => entry.kg);
  const change = points.length > 1 ? round(points[points.length - 1].value - points[0].value, 1) : 0;

  return (
    <Card>
      <Row style={styles.head}>
        <View>
          <ThemedText type="small">Weight</ThemedText>
          <ThemedText style={styles.weight}>{latest ? `${latest.kg} kg` : '– kg'}</ThemedText>
        </View>
        {points.length > 1 && (
          <View style={styles.badge}>
            <ThemedText themeColor="accent" style={styles.badgeText}>
              {change === 0 ? 'No change' : `${change < 0 ? '↓' : '↑'} ${Math.abs(change)} kg`}{' '}
              {getRangeLabel(range)}
            </ThemedText>
          </View>
        )}
      </Row>
      {points.length > 0 ? (
        <Chart
          key={range}
          kind="line"
          points={points}
          ticks={ticks}
          format={(value) => `${value} kg`}
          summary={`Weight chart with ${points.length} entries`}
        />
      ) : (
        <ThemedText type="small" themeColor="muted">
          {latest ? `No weight logged ${getRangeLabel(range)}.` : 'Log your weight to start the chart.'}
        </ThemedText>
      )}
      <Button
        secondary
        label="Log weight"
        icon="add"
        onPress={() => openWeightSheet()}
      />
      {latest && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/body-weight')}
          style={styles.history}>
          <ThemedText type="small" themeColor="accent">
            See all weights
          </ThemedText>
          <Icon name="chevron" size={12} color="accent" />
        </Pressable>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  history: {
    minHeight: 44,
    marginVertical: -Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  head: {
    justifyContent: 'space-between',
  },
  weight: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 700,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: Colors.accentSoft,
  },
  badgeText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 600,
  },
});
