import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui';
import { MUSCLES, type Muscle } from '@/lib/exercises';

/** Every muscle to choose from. */
export function MuscleChips({
  selected,
  onPick,
}: {
  selected?: Muscle;
  onPick: (muscle: Muscle) => void;
}) {
  return (
    <View style={styles.chips}>
      {MUSCLES.map((muscle) => (
        <Chip
          key={muscle}
          label={muscle}
          selected={muscle === selected}
          onPress={() => onPick(muscle)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
