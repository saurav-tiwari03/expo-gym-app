import { router } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, Icon, ProgressBar, Row } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { APP_NAME } from '@/lib/app-name';
import { getDaysAgo, isSameDay, useNow } from '@/lib/dates';
import { settings } from '@/lib/settings';
import { useSteps } from '@/lib/steps';

const BAR_HEIGHT = 44;

/** Steps for one day against the goal, with the last seven days as small bars. */
export function StepsCard({ day }: { day: Date }) {
  const now = useNow();
  const { stepGoal } = settings.useValue();
  const { access, allow, entries, getSteps } = useSteps(now);

  if (access === 'ask') {
    return (
      <Card>
        <Heading>Steps</Heading>
        <ThemedText themeColor="muted">
          Your iPhone already counts your steps. Allow motion access to see them here.
        </ThemedText>
        <Button secondary label="Show my steps" onPress={allow} />
      </Card>
    );
  }
  if (access === 'denied') {
    return (
      <Card>
        <Heading>Steps</Heading>
        <ThemedText themeColor="muted">
          Motion access is off. Turn on Motion & Fitness for {APP_NAME} in the iPhone’s Settings.
        </ThemedText>
        <Button secondary label="Open Settings" onPress={() => Linking.openSettings()} />
      </Card>
    );
  }
  if (access !== 'granted' && entries.length === 0) return null;

  const steps = getSteps(day);
  const left = stepGoal - steps;
  const isToday = isSameDay(day, now);
  const recent = Array.from({ length: 7 }, (_, i) => getDaysAgo(now, 6 - i));
  // For an older day, the seven days up to it.
  const week = recent.some((date) => isSameDay(date, day))
    ? recent
    : Array.from({ length: 7 }, (_, i) => getDaysAgo(day, 6 - i));
  const most = Math.max(stepGoal, ...week.map(getSteps));

  return (
    <Card
      accessibilityLabel={`${steps.toLocaleString()} of ${stepGoal.toLocaleString()} steps. See all steps`}
      onPress={() => router.push('/steps')}>
      <Row style={styles.between}>
        <Heading>Steps</Heading>
        <Icon name="chevron" size={14} color="muted" />
      </Row>
      <Row style={styles.main}>
        <View>
          <ThemedText style={styles.steps}>{steps.toLocaleString()}</ThemedText>
          <ThemedText type="small" themeColor="muted">
            / {stepGoal.toLocaleString()} steps
          </ThemedText>
        </View>
        <View style={styles.bars}>
          {week.map((date) => (
            <View key={date.toDateString()} style={styles.day}>
              <View
                style={[
                  styles.bar,
                  {
                    height: Math.max((getSteps(date) / most) * BAR_HEIGHT, 3),
                    backgroundColor: isSameDay(date, day) ? Colors.accent : Colors.raised,
                  },
                ]}
              />
              <ThemedText themeColor="muted" style={styles.dayName}>
                {date.toLocaleDateString(undefined, { weekday: 'narrow' })}
              </ThemedText>
            </View>
          ))}
        </View>
      </Row>
      <ProgressBar value={steps / stepGoal} />
      <ThemedText type="small" themeColor={left > 0 ? 'muted' : 'accent'}>
        {left <= 0
          ? 'Goal reached'
          : isToday
            ? `${left.toLocaleString()} to go`
            : steps === 0
              ? 'No steps saved for this day'
              : `${left.toLocaleString()} short of your goal`}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  between: {
    justifyContent: 'space-between',
  },
  main: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  steps: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  day: {
    alignItems: 'center',
    gap: 4,
  },
  bar: {
    width: 12,
    borderRadius: 4,
  },
  dayName: {
    fontSize: 11,
    lineHeight: 14,
  },
});
