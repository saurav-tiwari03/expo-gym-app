import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui';
import { formatSet, groupByExercise } from '@/lib/workouts';

/** Every exercise in a workout with its sets. */
export function WorkoutSets({
  sets,
}: {
  sets: { exercise: string; weight: number; reps: number }[];
}) {
  return (
    <Card>
      {groupByExercise(sets).map((group) => (
        <View key={group.exercise}>
          <ThemedText type="smallBold">{group.exercise}</ThemedText>
          <ThemedText type="small" themeColor="muted">
            {group.sets.map(formatSet).join(', ')}
          </ThemedText>
        </View>
      ))}
    </Card>
  );
}
