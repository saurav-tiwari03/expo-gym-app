import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CopyMeal } from '@/components/copy-meal';
import { DayPicker } from '@/components/day-picker';
import { FoodRow } from '@/components/food-row';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Empty, Heading, Icon, List, Row, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { formatDayLabel, isSameDay, useNow } from '@/lib/dates';
import { useFoodBase, useMealParams } from '@/lib/food-flow';
import { foods, getTotals } from '@/lib/nutrition';

export default function MealScreen() {
  const base = useFoodBase();
  const { meal, day } = useMealParams();
  const now = useNow();
  const [pickingDay, setPickingDay] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const items = foods.useAll().filter((food) => food.meal === meal && isSameDay(food.loggedAt, day));
  const totals = getTotals(items);
  const macros = [
    { label: 'Protein', short: 'P', value: totals.protein, color: 'protein' },
    { label: 'Carbs', short: 'C', value: totals.carbs, color: 'carbs' },
    { label: 'Fats', short: 'F', value: totals.fat, color: 'fat' },
    { label: 'Fibre', short: 'Fibre', value: totals.fibre ?? 0, color: 'fibre' },
  ] as const;

  function done() {
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/log');
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: meal,
          headerTitle: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${meal}, ${formatDayLabel(day, now)}. Change date`}
              onPress={() => setPickingDay((picking) => !picking)}
              style={styles.title}>
              <ThemedText style={styles.titleText}>{meal}</ThemedText>
              <View style={styles.date}>
                <ThemedText style={styles.dateText}>{formatDayLabel(day, now)}</ThemedText>
                <Icon name={pickingDay ? 'chevronUp' : 'chevronDown'} size={12} />
              </View>
            </Pressable>
          ),
        }}
      />
      {pickingDay && (
        <DayPicker
          label="Which day?"
          selected={day}
          onPick={(date) => {
            router.setParams({ day: String(date.getTime()) });
            setPickingDay(false);
            setOpen(null);
          }}
        />
      )}

      <Card>
        <Row style={styles.kcal}>
          <Icon name="flame" size={24} color="accent" />
          <ThemedText style={styles.kcalText}>{totals.kcal.toLocaleString()} kcal</ThemedText>
        </Row>
        <Row>
          {macros.map(({ label, value, color }) => (
            <View key={label} style={styles.macro}>
              <ThemedText themeColor={color} style={styles.macroValue}>
                {value} g
              </ThemedText>
              <ThemedText style={styles.macroLabel}>{label}</ThemedText>
            </View>
          ))}
        </Row>
      </Card>

      <Row style={styles.itemsHead}>
        <Heading>Items ({items.length})</Heading>
        <Pressable
          accessibilityRole="button"
          hitSlop={12}
          onPress={() =>
            router.dismissTo({ pathname: `${base}/add-food`, params: { meal, day } })
          }
          style={styles.add}>
          <Icon name="add" size={14} color="accent" />
          <ThemedText type="small" themeColor="accent">
            Add Food
          </ThemedText>
        </Pressable>
      </Row>
      {items.length === 0 && (
        <>
          <Empty>Nothing logged here.</Empty>
          <CopyMeal meal={meal} day={day} />
        </>
      )}
      {items.length > 0 && (
        <List>
          {items.map((food) => (
            <View key={food.id}>
              <FoodRow
                food={food}
                label="Options for"
                onPress={() => setOpen(open === food.id ? null : food.id)}>
                <Icon name="more" size={20} />
              </FoodRow>
              {open === food.id && (
                <Row style={styles.options}>
                  <Button
                    secondary
                    style={styles.option}
                    label="Change quantity"
                    onPress={() => {
                      setOpen(null);
                      router.push({ pathname: `${base}/quantity`, params: { id: food.id } });
                    }}
                  />
                  <Button
                    secondary
                    label="Remove"
                    onPress={() => foods.remove((item) => item.id === food.id)}
                  />
                </Row>
              )}
            </View>
          ))}
        </List>
      )}

      {items.length > 0 && (
        <Card style={styles.total}>
          <Row style={styles.between}>
            <Heading>Total</Heading>
            <Heading>{totals.kcal.toLocaleString()} kcal</Heading>
          </Row>
          <Row style={styles.between}>
            {macros.map(({ short, label, value, color }) => (
              <ThemedText key={label} accessibilityLabel={`${label} ${value} g`} type="small">
                <ThemedText type="smallBold" themeColor={color}>
                  {short}
                </ThemedText>{' '}
                {value} g
              </ThemedText>
            ))}
          </Row>
        </Card>
      )}
      <Button label="Done" icon="check" onPress={done} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    alignItems: 'center',
  },
  titleText: {
    fontSize: 17,
    lineHeight: 21,
    fontWeight: 700,
  },
  date: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    lineHeight: 16,
  },
  kcal: {
    justifyContent: 'center',
  },
  kcalText: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: 700,
  },
  macro: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: Colors.raised,
  },
  macroValue: {
    fontWeight: 700,
  },
  macroLabel: {
    fontSize: 13,
    lineHeight: 18,
  },
  itemsHead: {
    justifyContent: 'space-between',
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  options: {
    paddingBottom: 12,
  },
  option: {
    flex: 1,
  },
  total: {
    gap: Spacing.two,
  },
  between: {
    justifyContent: 'space-between',
  },
});
