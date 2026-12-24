import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FoodTile } from '@/components/food-tile';
import { ThemedText } from '@/components/themed-text';
import { describeFood } from '@/lib/nutrition';

/** A food's picture, name and amount, with something at the end of the row. */
export function FoodRow({
  food,
  label,
  onPress,
  children,
}: {
  food: { name: string; emoji?: string; serving?: string; kcal: number };
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${food.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <FoodTile emoji={food.emoji} />
      <View style={styles.text}>
        <ThemedText style={styles.name}>{food.name}</ThemedText>
        <ThemedText themeColor="muted" style={styles.detail}>
          {describeFood(food)}
        </ThemedText>
      </View>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  pressed: {
    opacity: 0.75,
  },
  text: {
    flex: 1,
  },
  name: {
    lineHeight: 21,
    fontWeight: 600,
  },
  detail: {
    fontSize: 13,
    lineHeight: 18,
  },
});
