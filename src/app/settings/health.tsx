import { ThemedText } from '@/components/themed-text';
import { Card, Heading, Screen } from '@/components/ui';

export default function HealthScreen() {
  return (
    <Screen>
      <Card>
        <Heading>Apple Health isn’t connected</Heading>
        <ThemedText themeColor="muted">
          Workouts and weight are saved in this app only. Your steps come straight from the iPhone’s
          own step counter.
        </ThemedText>
      </Card>
    </Screen>
  );
}
