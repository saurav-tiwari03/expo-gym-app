import { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Row } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { formatDay, getDaysAgo, getWeekDays, isSameDay } from '@/lib/dates';

const WEEKS_BACK = 52;
/** How many weeks ago each page is, oldest first, so this week is on the right. */
const WEEKS = Array.from({ length: WEEKS_BACK + 1 }, (_, i) => WEEKS_BACK - i);
const GAP = 6;

const formatMonth = (date: Date) =>
  date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

/** Pages of weeks to pick a day from. Swipe right for older weeks. */
export function DayStrip({
  now,
  selected,
  onSelect,
}: {
  now: Date;
  selected: Date;
  onSelect: (date: Date) => void;
}) {
  const list = useRef<FlatList<number>>(null);
  const [width, setWidth] = useState(0);
  // Starts on the selected day's week, which may be an older one when this shows again.
  const [page, setPage] = useState(() => {
    const index = WEEKS.findIndex((weeksAgo) =>
      getWeekDays(getDaysAgo(now, weeksAgo * 7)).some((date) => isSameDay(date, selected))
    );
    return index === -1 ? WEEKS_BACK : index;
  });
  const [firstPage] = useState(page);
  const shown = getWeekDays(getDaysAgo(now, WEEKS[page] * 7));
  const isAway = page !== WEEKS_BACK || !isSameDay(selected, now);

  function goToToday() {
    onSelect(now);
    list.current?.scrollToIndex({ index: WEEKS_BACK, animated: true });
  }

  return (
    <View style={styles.container}>
      <Row style={styles.head}>
        <ThemedText type="small" themeColor="muted">
          {formatMonth(shown[page === WEEKS_BACK ? (now.getDay() + 6) % 7 : 6])}
        </ThemedText>
        {isAway && (
          <Pressable accessibilityRole="button" hitSlop={12} onPress={goToToday}>
            <ThemedText type="small" themeColor="accent">
              Back to today
            </ThemedText>
          </Pressable>
        )}
      </Row>
      <View style={styles.pages} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (
          <FlatList
            ref={list}
            key={width}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={WEEKS}
            extraData={[now, selected]}
            keyExtractor={String}
            initialScrollIndex={firstPage}
            initialNumToRender={1}
            windowSize={5}
            getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            scrollEventThrottle={32}
            onScroll={(event) => {
              const next = Math.round(event.nativeEvent.contentOffset.x / width);
              setPage(Math.min(Math.max(next, 0), WEEKS_BACK));
            }}
            renderItem={({ item: weeksAgo }) => (
              <Week
                days={getWeekDays(getDaysAgo(now, weeksAgo * 7))}
                width={width}
                now={now}
                selected={selected}
                onSelect={onSelect}
              />
            )}
          />
        )}
      </View>
    </View>
  );
}

/** Seven days, Monday to Sunday. Days still to come are disabled. */
function Week({
  days,
  width,
  now,
  selected,
  onSelect,
}: {
  days: Date[];
  width: number;
  now: Date;
  selected: Date;
  onSelect: (date: Date) => void;
}) {
  return (
    <Row style={[styles.strip, { width }]}>
      {days.map((date) => {
        const isSelected = isSameDay(date, selected);
        const isFuture = date > now;
        const color = isSelected ? 'onAccent' : 'text';
        return (
          <Pressable
            key={date.toDateString()}
            accessibilityRole="button"
            accessibilityLabel={formatDay(date)}
            accessibilityState={{ selected: isSelected, disabled: isFuture }}
            disabled={isFuture}
            onPress={() => onSelect(date)}
            style={[styles.day, isSelected && styles.daySelected, isFuture && styles.dayFuture]}>
            <ThemedText themeColor={color} style={styles.dayLetter}>
              {'SMTWTFS'[date.getDay()]}
            </ThemedText>
            <ThemedText type="smallBold" themeColor={color}>
              {date.getDate()}
            </ThemedText>
          </Pressable>
        );
      })}
    </Row>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  head: {
    justifyContent: 'space-between',
  },
  // Half a gap sticks out on each side, so the days line up and pages don't touch.
  pages: {
    minHeight: 51,
    marginHorizontal: -GAP / 2,
  },
  strip: {
    gap: GAP,
    paddingHorizontal: GAP / 2,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  daySelected: {
    backgroundColor: Colors.accent,
  },
  dayFuture: {
    opacity: 0.5,
  },
  dayLetter: {
    fontSize: 12,
    lineHeight: 17,
  },
});
