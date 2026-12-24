import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Field, LinkRow, List, Row, Screen } from '@/components/ui';
import { toDateParts } from '@/lib/plan';
import { settings } from '@/lib/settings';
import type { Step } from '@/lib/setup';
import { weights } from '@/lib/weight';
import { openWeightSheet } from '@/lib/weight-sheet';

const NOT_SET = 'Not set';

function edit(step: Step) {
  router.push({ pathname: '/setup/[step]', params: { step, edit: '1' } });
}

function formatBirthday(birthday: string) {
  const { year, month, day } = toDateParts(birthday);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ProfileScreen() {
  const { name, gender, birthday, height, aim, activity } = settings.useValue();
  const latest = weights.useAll().at(-1);

  return (
    <Screen>
      <Card>
        <Row>
          <Field
            label="Name"
            value={name}
            onChangeText={(value) => settings.update({ name: value })}
            autoCapitalize="words"
          />
        </Row>
      </Card>
      <List>
        <LinkRow title="Gender" value={gender ?? NOT_SET} onPress={() => edit('gender')} />
        <LinkRow
          title="Birthday"
          value={birthday ? formatBirthday(birthday) : NOT_SET}
          onPress={() => edit('birthday')}
        />
        <LinkRow
          title="Height"
          value={height ? `${height} cm` : NOT_SET}
          onPress={() => edit('height')}
        />
        <LinkRow
          title="Weight"
          value={latest ? `${latest.kg} kg` : 'Not logged'}
          onPress={() => openWeightSheet()}
        />
        <LinkRow title="Goal" value={aim ?? NOT_SET} onPress={() => edit('goal')} />
        <LinkRow title="Daily activity" value={activity ?? NOT_SET} onPress={() => edit('activity')} />
      </List>
      <Button label="Update my plan" onPress={() => router.push('/setup')} />
      <ThemedText type="small" themeColor="muted">
        Goes through the setup questions again and works out new calorie, macro and water goals.
      </ThemedText>
    </Screen>
  );
}
