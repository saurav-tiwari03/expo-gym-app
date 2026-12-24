import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { BottomSheet } from '@/components/bottom-sheet';
import { DateField } from '@/components/date-field';
import { ThemedText } from '@/components/themed-text';
import { Button, Field, Row } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { getLogTime, isSameDay } from '@/lib/dates';
import { parseNumber, round } from '@/lib/numbers';
import { weights, type Weight } from '@/lib/weight';
import { closeWeightSheet, useWeightSheet } from '@/lib/weight-sheet';

/** Logs or changes a body weight, when something calls `openWeightSheet`. */
export function WeightSheet() {
  const open = useWeightSheet();
  return open && <Sheet key={open.entry?.id ?? 'new'} entry={open.entry} />;
}

function Sheet({ entry }: { entry?: Weight }) {
  const latest = weights.useAll().at(-1);
  const [today] = useState(() => new Date());
  const [day, setDay] = useState(() => new Date(entry?.loggedAt ?? today));
  const [text, setText] = useState(entry ? String(entry.kg) : '');
  const kg = round(parseNumber(text), 1);

  function save() {
    if (entry) {
      const loggedAt = isSameDay(day, entry.loggedAt) ? entry.loggedAt : getLogTime(day.getTime());
      weights.change((item) => (item.id === entry.id ? { ...item, kg, loggedAt } : item));
    } else {
      weights.add({ kg, loggedAt: getLogTime(day.getTime()) });
    }
    closeWeightSheet();
  }

  return (
    <BottomSheet onDismiss={closeWeightSheet}>
      {(close) => (
        <>
          <ThemedText accessibilityRole="header" style={styles.title}>
            {entry ? 'Edit weight' : 'Log weight'}
          </ThemedText>
          <Row style={styles.date}>
            <ThemedText>Date</ThemedText>
            <DateField label="Date" value={day} max={today} onChange={setDay} />
          </Row>
          <Row>
            <Field
              label="Weight (kg)"
              value={text}
              onChangeText={setText}
              placeholder={latest ? String(latest.kg) : '0'}
              keyboardType="decimal-pad"
              selectTextOnFocus
              autoFocus
            />
          </Row>
          <Button
            label="Save"
            icon="check"
            disabled={!(kg > 0 && kg < 500)}
            onPress={() => close(save)}
            style={styles.save}
          />
          <Button secondary label="Cancel" onPress={() => close()} />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    paddingTop: Spacing.two,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
    textAlign: 'center',
  },
  date: {
    minHeight: 44,
    justifyContent: 'space-between',
  },
  save: {
    marginTop: Spacing.one,
  },
});
