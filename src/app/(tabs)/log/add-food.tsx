import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { FoodRow } from '@/components/food-row';
import {
  Empty,
  Icon,
  IconButton,
  LinkRow,
  List,
  Row,
  Screen,
  Segments,
} from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useFoodBase, useMealParams } from '@/lib/food-flow';
import { favorites, getRecentFoods, isSupplement, useFoodLibrary, type LibraryFood } from '@/lib/food-library';
import { foods } from '@/lib/nutrition';

const VIEWS = ['Recent', 'Favourites', 'All Foods'] as const;
type ListName = (typeof VIEWS)[number];

export default function AddFoodScreen() {
  const base = useFoodBase();
  const params = useMealParams();
  const library = useFoodLibrary();
  const forSupplements = params.meal === 'Supplements';
  const recent = getRecentFoods(foods.useAll(), library);
  const { names } = favorites.useValue();
  const [view, setView] = useState<ListName>(() =>
    recent.length > 0 && !forSupplements ? 'Recent' : 'All Foods'
  );
  const [search, setSearch] = useState('');

  const known = [...library, ...recent.filter((food) => !library.includes(food))];
  const query = search.trim().toLowerCase();
  const lists: Record<ListName, LibraryFood[]> = {
    Recent: recent.slice(0, 20),
    Favourites: names.flatMap((name) => known.find((food) => food.name === name) ?? []),
    'All Foods': forSupplements
      ? [...library.filter(isSupplement), ...library.filter((food) => !isSupplement(food))]
      : library,
  };
  const results = query
    ? known.filter((food) => food.name.toLowerCase().includes(query))
    : lists[view];

  return (
    <Screen>
      <Row>
        <View style={styles.search}>
          <Icon name="search" size={18} color="muted" />
          <TextInput
            accessibilityLabel="Search food"
            value={search}
            onChangeText={setSearch}
            placeholder={forSupplements ? 'Search whey, creatine' : 'Search oats, chicken, rice'}
            placeholderTextColor={Colors.muted}
            selectionColor={Colors.accent}
            autoCorrect={false}
            clearButtonMode="while-editing"
            returnKeyType="search"
            style={styles.input}
          />
        </View>
        <View style={styles.scan}>
          <IconButton
            name="scan"
            label="Scan a barcode"
            onPress={() => router.push({ pathname: `${base}/scan`, params })}
          />
        </View>
      </Row>

      {query === '' && (
        <List>
          <LinkRow
            icon="camera"
            iconColor="accent"
            title="Add with photo"
            detail="Get everything on your plate at once"
            onPress={() => router.push({ pathname: `${base}/photo`, params })}
          />
        </List>
      )}
      {query === '' && <Segments options={VIEWS} value={view} onChange={setView} />}
      {results.length > 0 && (
        <List>
          {results.map((food, index) => (
            <FoodRow
              key={`${food.name}-${index}`}
              food={food}
              label="Add"
              onPress={() =>
                router.push({ pathname: `${base}/quantity`, params: { ...params, food: food.name } })
              }>
              <Icon name="addCircle" size={24} />
            </FoodRow>
          ))}
        </List>
      )}
      {results.length === 0 && (
        <Empty>
          {query !== ''
            ? `No food matches “${search.trim()}”.`
            : view === 'Recent'
              ? 'Foods you log show up here.'
              : 'No favourites yet. Open a food and tap the star.'}
        </Empty>
      )}
      {(query !== '' || view === 'All Foods') && (
        <List>
          <LinkRow
            icon="add"
            iconColor="accent"
            title="Create your own food"
            detail="For anything that isn’t listed"
            onPress={() => router.push({ pathname: `${base}/new-food`, params })}
          />
        </List>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: Colors.raised,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 48,
    padding: 0,
    fontSize: 16,
    color: Colors.text,
  },
  scan: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.raised,
  },
});
