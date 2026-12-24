import { View } from 'react-native';

import { Button, Card, EntryRow, Heading, ProgressBar, Row } from '@/components/ui';
import { confirmDelete } from '@/lib/confirm';
import { formatTime, getLogTime, isSameDay, useNow } from '@/lib/dates';
import { round } from '@/lib/numbers';
import { water } from '@/lib/nutrition';
import { settings } from '@/lib/settings';

/** Water for one day, today unless you pass another. */
export function WaterLog({ day }: { day?: Date }) {
  const now = useNow();
  const date = day ?? now;
  const { waterMl } = settings.useValue();
  const today = water.useAll().filter((drink) => isSameDay(drink.loggedAt, date));
  const ml = today.reduce((total, drink) => total + drink.ml, 0);

  return (
    <Card>
      <Heading>
        Water: {round(ml / 1000, 2)} / {round(waterMl / 1000, 2)} L
      </Heading>
      <ProgressBar value={ml / waterMl} />
      <Row>
        {[250, 500, 750].map((amount) => (
          <Button
            key={amount}
            secondary
            style={{ flex: 1, paddingHorizontal: 0 }}
            label={`+${amount} ml`}
            onPress={() => water.add({ ml: amount, loggedAt: getLogTime(date.getTime()) })}
          />
        ))}
      </Row>
      {today.length > 0 && (
        <View>
          {[...today].reverse().map((drink) => (
            <EntryRow
              key={drink.id}
              title={`${drink.ml} ml`}
              detail={formatTime(drink.loggedAt)}
              onDelete={() =>
                confirmDelete(`${drink.ml} ml of water`, () =>
                  water.remove((entry) => entry.id === drink.id)
                )
              }
            />
          ))}
        </View>
      )}
    </Card>
  );
}
