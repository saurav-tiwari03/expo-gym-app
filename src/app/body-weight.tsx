import { ThemedText } from '@/components/themed-text';
import { Button, Card, Empty, EntryRow, Heading, Screen } from '@/components/ui';
import { confirmDelete } from '@/lib/confirm';
import { formatDay, formatTime } from '@/lib/dates';
import { round } from '@/lib/numbers';
import { settings } from '@/lib/settings';
import { weights } from '@/lib/weight';
import { openWeightSheet } from '@/lib/weight-sheet';

export default function BodyWeightScreen() {
  const all = weights.useAll();
  const latest = all.at(-1);
  const { targetKg } = settings.useValue();
  const toGo = latest && targetKg !== null ? round(Math.abs(latest.kg - targetKg), 1) : null;

  return (
    <Screen>
      <Button label="Log weight" icon="add" onPress={() => openWeightSheet()} />
      {toGo !== null && (
        <Card>
          <ThemedText>
            {toGo === 0 ? `You’re at your ${targetKg} kg target.` : `${toGo} kg to your ${targetKg} kg target`}
          </ThemedText>
        </Card>
      )}
      {all.length === 0 && <Empty>Your weight entries show up here.</Empty>}
      {all.length > 0 && (
        <Card style={{ gap: 4 }}>
          <Heading>History</Heading>
          {[...all].reverse().map((entry) => (
            <EntryRow
              key={entry.id}
              title={`${entry.kg} kg`}
              detail={`${formatDay(entry.loggedAt)}, ${formatTime(entry.loggedAt)}`}
              onPress={() => openWeightSheet(entry)}
              onDelete={() =>
                confirmDelete(`${entry.kg} kg`, () => weights.remove((item) => item.id === entry.id))
              }
            />
          ))}
        </Card>
      )}
    </Screen>
  );
}
