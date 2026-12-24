import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CopyMeal } from '@/components/copy-meal';
import { NutritionSummary } from '@/components/nutrition-summary';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, Icon, Row, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { formatDayLabel, getLogTime, isSameDay, useNow } from '@/lib/dates';
import { useFoodBase, useMealParams } from '@/lib/food-flow';
import { quickAdd } from '@/lib/food-library';
import { count } from '@/lib/numbers';
import { foods, MEAL_ICONS, MEALS, type Meal } from '@/lib/nutrition';

export default function LogFoodScreen() {
  const base = useFoodBase();
  const now = useNow();
  const params = useMealParams();
  const { day } = params;
  const isToday = isSameDay(day, now);
  const [meal, setMeal] = useState<Meal>(params.meal);
  const [added, setAdded] = useState<{ ids: string[]; text: string } | null>(null);
  const eaten = foods.useAll().filter((food) => isSameDay(food.loggedAt, day));

  function undo() {
    foods.remove((food) => added?.ids.includes(food.id) ?? false);
    setAdded(null);
  }

  return (
    <Screen>
      <Heading>Select Meal</Heading>
      <View style={styles.meals}>
        {MEALS.map((item) => {
          const selected = item === meal;
          const color = selected ? 'onAccent' : 'text';
          return (
            <Pressable
              key={item}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setMeal(item)}
              style={[styles.meal, selected && styles.mealSelected]}>
              <Icon name={MEAL_ICONS[item]} size={24} color={color} />
              <ThemedText themeColor={color} numberOfLines={1} adjustsFontSizeToFit style={styles.mealName}>
                {item}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <ThemedText type="smallBold" style={styles.quickTitle}>
        Or quick add
      </ThemedText>
      <Row>
        {[300, 500, 700].map((kcal) => (
          <Button
            key={kcal}
            secondary
            style={styles.quick}
            label={`+ ${kcal} kcal`}
            onPress={() =>
              setAdded({
                ids: [quickAdd(kcal, meal, getLogTime(day))],
                text: `Added ${kcal} kcal to ${meal}.`,
              })
            }
          />
        ))}
      </Row>
      {added && (
        <Row style={styles.added}>
          <ThemedText type="small" themeColor="muted">
            {added.text}
          </ThemedText>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={undo}>
            <ThemedText type="small" themeColor="accent">
              Undo
            </ThemedText>
          </Pressable>
        </Row>
      )}

      <CopyMeal
        meal={meal}
        day={day}
        onCopied={(copied) =>
          setAdded({
            ids: copied.map((food) => food.id),
            text: `Added ${count(copied.length, 'item')} to ${meal}.`,
          })
        }
      />

      <Card>
        <Heading>{isToday ? 'Today’s Nutrition' : formatDayLabel(day, now)}</Heading>
        <NutritionSummary items={eaten} />
      </Card>
      <Button
        secondary
        label="Add with photo"
        icon="camera"
        onPress={() => router.push({ pathname: `${base}/photo`, params: { meal, day } })}
      />
      <Button
        label="Continue"
        icon="arrow"
        onPress={() => router.push({ pathname: `${base}/add-food`, params: { meal, day } })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  meals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  meal: {
    flexGrow: 1,
    flexBasis: '30%',
    minHeight: 80,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  mealSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent,
  },
  mealName: {
    fontSize: 15,
    fontWeight: 700,
  },
  quickTitle: {
    marginTop: Spacing.two,
  },
  quick: {
    flex: 1,
    paddingHorizontal: 0,
  },
  added: {
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.one,
  },
});
