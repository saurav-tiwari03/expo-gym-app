import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Keyboard } from 'react-native';

import { Chart } from '@/components/chart';
import { StatRow } from '@/components/stat-row';
import {
  Button,
  Card,
  Empty,
  EntryRow,
  Field,
  Heading,
  Row,
  Screen,
  Segments,
} from '@/components/ui';
import { confirmDelete } from '@/lib/confirm';
import { formatDay, useNow } from '@/lib/dates';
import { measurements, PARTS, type Part } from '@/lib/measurements';
import { parseNumber, round } from '@/lib/numbers';
import { toLine } from '@/lib/ranges';

export default function MeasurementsScreen() {
  const now = useNow();
  const params = useLocalSearchParams<{ part?: string }>();
  const [part, setPart] = useState<Part>(PARTS.find((item) => item === params.part) ?? 'Waist');
  const [text, setText] = useState('');
  const entries = measurements.useAll().filter((entry) => entry.part === part);
  const latest = entries.at(-1);
  const cm = round(parseNumber(text), 1);
  const { points, ticks } = toLine(entries, 'Year', now, (entry) => entry.cm);
  const change = latest ? round(latest.cm - entries[0].cm, 1) : 0;

  function save() {
    measurements.add({ part, cm });
    setText('');
    Keyboard.dismiss();
  }

  return (
    <Screen>
      <Segments
        options={PARTS}
        value={part}
        onChange={(next) => {
          setPart(next);
          setText('');
        }}
      />
      <Card>
        <Row>
          <Field
            label={`${part} (cm)`}
            value={text}
            onChangeText={setText}
            placeholder={latest ? String(latest.cm) : '0'}
            keyboardType="decimal-pad"
          />
        </Row>
        <Button label="Save" disabled={!(cm > 0 && cm < 400)} onPress={save} />
      </Card>
      {!latest && <Empty>No {part.toLowerCase()} measurements yet.</Empty>}
      {latest && (
        <>
          <Card>
            <StatRow
              stats={[
                { label: 'Latest', value: `${latest.cm} cm` },
                { label: 'Since you started', value: `${change > 0 ? '+' : ''}${change} cm` },
              ]}
            />
            {points.length > 1 && (
              <Chart
                key={part}
                kind="line"
                points={points}
                ticks={ticks}
                format={(value) => `${value} cm`}
                summary={`${part} chart for the past year`}
              />
            )}
          </Card>
          <Card style={{ gap: 4 }}>
            <Heading>History</Heading>
            {[...entries].reverse().map((entry) => (
              <EntryRow
                key={entry.id}
                title={`${entry.cm} cm`}
                detail={formatDay(entry.loggedAt)}
                onDelete={() =>
                  confirmDelete(`${part}, ${entry.cm} cm`, () =>
                    measurements.remove((item) => item.id === entry.id)
                  )
                }
              />
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
