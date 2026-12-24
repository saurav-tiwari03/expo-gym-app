import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Empty, IconButton, Row, Screen } from '@/components/ui';
import { useWeek, WeekSummary } from '@/components/week-summary';
import { getDaysAgo } from '@/lib/dates';
import { isEmptyWeek } from '@/lib/weekly';

const NAMES = ['This week', 'Last week'];

export default function WeeklyScreen() {
  const { now, getWeek } = useWeek();
  const [weeksAgo, setWeeksAgo] = useState(0);
  const week = getWeek(getDaysAgo(now, weeksAgo * 7));
  const title = NAMES[weeksAgo] ?? `${weeksAgo} weeks ago`;

  return (
    <Screen>
      <Row style={styles.head}>
        <IconButton
          filled
          name="back"
          label="Earlier week"
          onPress={() => setWeeksAgo(weeksAgo + 1)}
        />
        <ThemedText type="smallBold">{title}</ThemedText>
        <IconButton
          filled
          name="chevron"
          label="Later week"
          color={weeksAgo === 0 ? 'muted' : 'text'}
          onPress={() => setWeeksAgo(Math.max(weeksAgo - 1, 0))}
        />
      </Row>
      {isEmptyWeek(week) ? (
        <Empty>Nothing logged this week.</Empty>
      ) : (
        <WeekSummary week={week} title={title} />
      )}
      <ThemedText type="small" themeColor="muted">
        Averages only count days with something logged.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: {
    justifyContent: 'space-between',
  },
});
