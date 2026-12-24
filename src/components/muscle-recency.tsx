import { StyleSheet, useWindowDimensions, View } from 'react-native';
import type { Slug } from 'react-native-body-highlighter';

import { BodyFigure } from '@/components/body-figure';
import { ThemedText } from '@/components/themed-text';
import { Card, Heading, Row } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useNow } from '@/lib/dates';
import { useFindExercise } from '@/lib/exercises';
import { BODY_PARTS, getLastTrained, type BodyPart } from '@/lib/muscle-recency';
import { settings } from '@/lib/settings';
import { workoutSets } from '@/lib/workouts';

const RED = '#F0524B';
const ORANGE = '#F28C28';
const YELLOW = '#F9DC5C';
/** Untrained muscles: visible on the card in dark and light mode. */
const EMPTY = `${Colors.muted}66`;

const PARTS = Object.keys(BODY_PARTS) as BodyPart[];
const NOT_MUSCLES: Slug[] = ['head', 'hair', 'neck', 'hands', 'knees', 'ankles', 'feet'];

const MAX_WIDTH = 200;

/** Front and back of your body, colored by how recently you trained each muscle. */
export function MuscleRecency() {
  const { width } = useWindowDimensions();
  const { gender } = settings.useValue();
  const getLast = getLastTrained(workoutSets.useAll(), useNow(), useFindExercise());

  const inDays = (from: number, to: number) =>
    PARTS.filter((part) => {
      const daysAgo = getLast(part) ?? Infinity;
      return daysAgo >= from && daysAgo <= to;
    });
  const levels = [
    { color: RED, label: 'Today or yesterday', parts: inDays(0, 1) },
    { color: ORANGE, label: '2 to 3 days ago', parts: inDays(2, 3) },
    { color: YELLOW, label: '4 to 6 days ago', parts: inDays(4, 6) },
    { color: EMPTY, label: 'A week or more ago', parts: inDays(7, Infinity) },
  ];
  function getColor(slug: Slug) {
    if (NOT_MUSCLES.includes(slug)) return Colors.raised;
    return levels.find(({ parts }) => parts.some((part) => part === slug))?.color ?? EMPTY;
  }

  // Two bodies side by side, inside the screen's and the card's padding.
  const bodyWidth = Math.min((width - Spacing.three * 5) / 2, MAX_WIDTH);

  return (
    <Card>
      <Row style={styles.head}>
        <Heading>Muscles worked</Heading>
        <ThemedText type="small" themeColor="muted">
          Most recent
        </ThemedText>
      </Row>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={levels
          .filter(({ parts }) => parts.length > 0)
          .map(({ label, parts }) => `${label}: ${parts.map((part) => BODY_PARTS[part]).join(', ')}`)
          .join('. ')}
        style={styles.bodies}>
        {(['front', 'back'] as const).map((side) => (
          <View key={side} style={styles.body}>
            <BodyFigure
              side={side}
              sex={gender === 'Female' ? 'female' : 'male'}
              width={bodyWidth}
              getColor={getColor}
            />
            <ThemedText type="small" themeColor="muted">
              {side === 'front' ? 'Front' : 'Back'}
            </ThemedText>
          </View>
        ))}
      </View>
      <View style={styles.key}>
        {levels.map(({ color, label }) => (
          <View key={label} style={styles.level}>
            <View style={[styles.swatch, { backgroundColor: color }]} />
            <ThemedText type="small">{label}</ThemedText>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: {
    justifyContent: 'space-between',
  },
  bodies: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  body: {
    alignItems: 'center',
    gap: Spacing.one,
  },
  key: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.two,
    marginTop: Spacing.one,
  },
  level: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 4,
  },
});
