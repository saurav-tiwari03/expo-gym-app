import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FoodTile } from '@/components/food-tile';
import { ThemedText } from '@/components/themed-text';
import { Empty, Field, IconButton, List, Row } from '@/components/ui';
import { confirmDelete } from '@/lib/confirm';
import { COMMON_FOODS, customFoods, favorites, toggleFavorite } from '@/lib/food-library';
import { formatMacros } from '@/lib/nutrition';

/** Every food you can log, with favorites to toggle and your own foods to delete. */
export function FoodLibrary() {
  const [search, setSearch] = useState('');
  const custom = customFoods.useAll();
  const { names } = favorites.useValue();
  const query = search.trim().toLowerCase();
  const all = [
    ...[...custom].reverse().map((food) => ({ food, id: food.id })),
    ...COMMON_FOODS.map((food) => ({ food, id: undefined })),
  ].filter(({ food }) => food.name.toLowerCase().includes(query));

  return (
    <>
      <Row>
        <Field
          label="Search foods"
          value={search}
          onChangeText={setSearch}
          placeholder="Oats, egg, rice"
          autoCorrect={false}
          returnKeyType="search"
        />
      </Row>
      {all.length === 0 && <Empty>No food matches “{search.trim()}”.</Empty>}
      {all.length > 0 && (
        <List>
          {all.map(({ food, id }) => {
            const isFavorite = names.includes(food.name);
            return (
              <Row key={id ?? food.name} style={styles.row}>
                <FoodTile emoji={food.emoji} />
                <View style={styles.grow}>
                  <ThemedText style={styles.name}>{food.name}</ThemedText>
                  <ThemedText themeColor="muted" style={styles.detail}>
                    {food.serving} · {Math.round(food.kcal)} kcal
                  </ThemedText>
                  <ThemedText themeColor="muted" style={styles.detail}>
                    {formatMacros(food)}
                  </ThemedText>
                </View>
                {id && (
                  <IconButton
                    name="close"
                    color="muted"
                    label={`Delete ${food.name}`}
                    onPress={() =>
                      confirmDelete(food.name, () => customFoods.remove((item) => item.id === id))
                    }
                  />
                )}
                <IconButton
                  name={isFavorite ? 'starFilled' : 'star'}
                  color={isFavorite ? 'accent' : 'muted'}
                  label={isFavorite ? `Unfavorite ${food.name}` : `Favorite ${food.name}`}
                  onPress={() => toggleFavorite(food.name)}
                />
              </Row>
            );
          })}
        </List>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  row: {
    paddingVertical: 10,
    gap: 12,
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
