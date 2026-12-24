import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { FoodTile } from '@/components/food-tile';
import { ThemedText } from '@/components/themed-text';
import {
  Button,
  Card,
  Empty,
  Heading,
  Icon,
  IconButton,
  Row,
  Screen,
  Segments,
} from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { getLogTime } from '@/lib/dates';
import { useFoodBase, useMealParams } from '@/lib/food-flow';
import {
  favorites,
  formatAmount,
  getRecentFoods,
  getUnits,
  isMetric,
  logFood,
  toggleFavorite,
  useFoodLibrary,
  type LibraryFood,
} from '@/lib/food-library';
import { parseNumber, round } from '@/lib/numbers';
import { foods, scaleNutrition } from '@/lib/nutrition';

const MAX_AMOUNT = 10_000;

export default function QuantityScreen() {
  // `id` is a food that's already logged, to change its amount.
  const { food: name, id } = useLocalSearchParams<{ food?: string; id?: string }>();
  const library = useFoodLibrary();
  const logged = foods.useAll();
  const entry = logged.find((item) => item.id === id);
  const food = id
    ? entry && { ...entry, serving: entry.serving ?? '1 serving' }
    : (library.find((item) => item.name === name) ??
      getRecentFoods(logged, library).find((item) => item.name === name));

  if (!food) {
    return (
      <Screen>
        <Empty>This food was deleted.</Empty>
      </Screen>
    );
  }
  return <Quantity food={food} id={id} />;
}

function Quantity({ food: current, id }: { food: LibraryFood; id?: string }) {
  // Saving a change updates the entry this screen started from, so keep the original.
  const [food] = useState(current);
  const base = useFoodBase();
  const params = useMealParams();
  const { names } = favorites.useValue();
  const units = getUnits(food);
  const metric = units.find((item) => isMetric(item.label));
  const household = units.find((item) => !isMetric(item.label));
  const [unit, setUnit] = useState(units[0]);
  const [text, setText] = useState(String(units[0].perServing));

  const amount = parseNumber(text);
  const valid = amount > 0 && amount <= MAX_AMOUNT;
  const factor = valid ? amount / unit.perServing : 0;
  const serving = formatAmount(valid ? amount : 0, unit.label);
  const total = scaleNutrition(food, factor);
  const isFavorite = names.includes(food.name);

  function changeUnit(label: string) {
    const next = units.find((item) => item.label === label);
    if (!next || next.label === unit.label) return;
    setUnit(next);
    // Grams start from the same amount; for pieces and cups, one is the likely answer.
    const converted = round((factor || 1) * next.perServing);
    setText(String(isMetric(label) ? Math.max(converted, 1) : 1));
  }

  function save() {
    Keyboard.dismiss();
    if (id) {
      foods.update(id, { serving, ...total });
      router.back();
      return;
    }
    logFood(food, factor, serving, params.meal, getLogTime(params.day));
    router.replace({ pathname: `${base}/meal`, params });
  }

  const rows = [
    { icon: 'flame', label: 'Calories', value: `${Math.round(total.kcal).toLocaleString()} kcal` },
    { icon: 'protein', label: 'Protein', value: `${round(total.protein, 1)} g` },
    { icon: 'carbs', label: 'Carbs', value: `${round(total.carbs, 1)} g` },
    { icon: 'water', label: 'Fats', value: `${round(total.fat, 1)} g` },
    {
      icon: 'fibre',
      label: 'Fibre',
      value: total.fibre === undefined ? 'Not known' : `${round(total.fibre, 1)} g`,
    },
  ] as const;

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: id ? 'Change Quantity' : 'Add Quantity',
          headerRight: () => (
            <IconButton
              name={isFavorite ? 'starFilled' : 'star'}
              color={isFavorite ? 'accent' : 'text'}
              label={isFavorite ? `Unfavourite ${food.name}` : `Favourite ${food.name}`}
              onPress={() => toggleFavorite(food.name)}
            />
          ),
        }}
      />
      <Row style={styles.head}>
        <FoodTile emoji={food.emoji} size={72} />
        <View style={styles.grow}>
          <Heading>{food.name}</Heading>
          <ThemedText type="small" themeColor="muted">
            {Math.round(food.kcal).toLocaleString()} kcal per {food.serving}
          </ThemedText>
        </View>
      </Row>

      <Card>
        <Heading>Quantity</Heading>
        <View style={styles.amount}>
          <TextInput
            accessibilityLabel={`Quantity in ${unit.label}`}
            value={text}
            onChangeText={setText}
            placeholder="0"
            placeholderTextColor={Colors.muted}
            selectionColor={Colors.accent}
            keyboardType="decimal-pad"
            selectTextOnFocus
            style={styles.input}
          />
          <ThemedText style={styles.unit}>{serving.replace(/^\S+ /, '')}</ThemedText>
        </View>
        {units.length > 1 && (
          <Segments
            options={units.map((item) => item.label)}
            value={unit.label}
            onChange={changeUnit}
          />
        )}
        {metric && household && (
          <ThemedText type="small" themeColor="muted">
            {formatAmount(1, household.label)} is about{' '}
            {formatAmount(round(metric.perServing / household.perServing), metric.label)}
          </ThemedText>
        )}
      </Card>

      <Card style={styles.table}>
        <Row style={styles.tableHead}>
          <Heading>Nutrition</Heading>
          <ThemedText type="small" themeColor="muted">
            {valid ? `for ${serving}` : 'Enter an amount'}
          </ThemedText>
        </Row>
        {rows.map(({ icon, label, value }) => (
          <Row key={label} style={styles.line}>
            <Icon name={icon} size={18} />
            <ThemedText style={styles.grow}>{label}</ThemedText>
            <ThemedText style={styles.value}>{value}</ThemedText>
          </Row>
        ))}
      </Card>
      <Button label={id ? 'Save' : `Add to ${params.meal}`} disabled={!valid} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  head: {
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  amount: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    borderColor: Colors.raised,
    backgroundColor: Colors.background,
  },
  // The number and its unit meet in the middle of the box.
  input: {
    flex: 1,
    minWidth: 0,
    height: 52,
    padding: 0,
    paddingRight: 3,
    fontSize: 20,
    fontWeight: 700,
    textAlign: 'right',
    color: Colors.text,
  },
  unit: {
    flex: 1,
    paddingLeft: 3,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  table: {
    gap: 0,
    paddingBottom: Spacing.one,
  },
  tableHead: {
    paddingBottom: Spacing.two,
  },
  line: {
    minHeight: 46,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
  value: {
    fontWeight: 600,
    fontVariant: ['tabular-nums'],
  },
});
