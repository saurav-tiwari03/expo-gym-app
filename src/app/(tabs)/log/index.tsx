import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { RecentLogs } from '@/components/recent-logs';
import { ThemedText } from '@/components/themed-text';
import {
  Empty,
  Heading,
  Icon,
  LinkRow,
  List,
  Row,
  Screen,
  Segments,
  type IconName,
} from '@/components/ui';
import { WaterLog } from '@/components/water-log';
import { Colors, Spacing } from '@/constants/theme';
import { useRecentLogs } from '@/lib/recent';
import { openWeightSheet } from '@/lib/weight-sheet';

const VIEWS = ['Workout', 'Nutrition'] as const;
const VIEW_ICONS = { Workout: 'dumbbell', Nutrition: 'lunch' } as const;

export default function LogScreen() {
  const [view, setView] = useState<(typeof VIEWS)[number]>('Workout');
  const logs = useRecentLogs();

  return (
    <Screen title="Log" subtitle="Record your workout or food">
      <Segments options={VIEWS} icons={VIEW_ICONS} value={view} onChange={setView} />

      <View style={styles.hero}>
        {view === 'Workout' ? <Calendar /> : <Bowl />}
        <ThemedText style={styles.question}>What do you want to log?</ThemedText>
        <ThemedText themeColor="muted" style={styles.hint}>
          {view === 'Workout'
            ? 'Track a workout or log your food intake for today.'
            : 'Add a meal, track calories and nutrition for today.'}
        </ThemedText>
      </View>

      <Row style={styles.actions}>
        <Action
          icon="dumbbell"
          label="Log Workout"
          primary={view === 'Workout'}
          onPress={() => router.push('/log/workout')}
        />
        <Action
          icon="lunch"
          label="Log Food"
          primary={view === 'Nutrition'}
          onPress={() => router.push('/log/food')}
        />
      </Row>

      <Row style={styles.recentHead}>
        <Heading>Recent Logs</Heading>
        {logs.length > 0 && (
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => router.push('/log/history')}
            style={styles.viewAll}>
            <ThemedText type="small" themeColor="accent">
              View All
            </ThemedText>
            <Icon name="chevron" size={12} color="accent" />
          </Pressable>
        )}
      </Row>
      {logs.length > 0 ? (
        <RecentLogs logs={logs.slice(0, 4)} />
      ) : (
        <Empty>Workouts and meals you log show up here.</Empty>
      )}

      {view === 'Nutrition' && (
        <>
          <WaterLog />
          <List>
            <LinkRow
              icon="weight"
              title="Log body weight"
              onPress={() => openWeightSheet()}
            />
          </List>
        </>
      )}
    </Screen>
  );
}

function Action({
  icon,
  label,
  primary,
  onPress,
}: {
  icon: IconName;
  label: string;
  primary: boolean;
  onPress: () => void;
}) {
  const color = primary ? 'onAccent' : 'text';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        primary && styles.actionPrimary,
        pressed && styles.pressed,
      ]}>
      <Icon name={icon} size={26} color={color} />
      <ThemedText themeColor={color} style={styles.actionLabel}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function Calendar() {
  return (
    <Svg width={112} height={84} viewBox="0 0 112 84">
      <Path
        d="M16,10 h52 a8,8 0 0 1 8,8 v52 a8,8 0 0 1 -8,8 h-52 a8,8 0 0 1 -8,-8 v-52 a8,8 0 0 1 8,-8 Z M8,28 H76 M26,3 V16 M58,3 V16"
        stroke={Colors.muted}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <Rect x={56} y={48} width={36} height={36} rx={9} fill={Colors.accent} />
      <Path
        d="M74,58 V74 M66,66 H82"
        stroke={Colors.onAccent}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M88,22 L97,12 M93,31 L106,29"
        stroke={Colors.accent}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function Bowl() {
  return (
    <Svg width={112} height={84} viewBox="0 0 112 84">
      <Path
        d="M14,44 H90 A38,34 0 0 1 66,76 H38 A38,34 0 0 1 14,44 Z M24,44 C18,30 26,22 36,20 C44,28 44,38 40,44 M40,40 C38,22 46,12 56,8 C66,16 68,30 62,42 M62,38 C62,28 70,22 82,24 C84,34 80,40 76,44 M36,28 V44 M54,20 V44 M74,32 L66,44"
        stroke={Colors.text}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M90,16 L98,7 M95,25 L107,23"
        stroke={Colors.accent}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.four,
  },
  question: {
    marginTop: Spacing.three,
    fontSize: 20,
    lineHeight: 27,
    fontWeight: 700,
    textAlign: 'center',
  },
  hint: {
    maxWidth: 280,
    marginTop: Spacing.one,
    textAlign: 'center',
  },
  actions: {
    gap: 12,
  },
  action: {
    flex: 1,
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 16,
    backgroundColor: Colors.raised,
  },
  actionPrimary: {
    backgroundColor: Colors.accent,
  },
  actionLabel: {
    fontWeight: 700,
  },
  pressed: {
    opacity: 0.75,
  },
  recentHead: {
    justifyContent: 'space-between',
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.one,
  },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
});
