import { router } from 'expo-router';
import { useState } from 'react';

import { DailyNutrition } from '@/components/daily-nutrition';
import { DayStrip } from '@/components/day-strip';
import { FoodLibrary } from '@/components/food-library';
import { NutritionWeek } from '@/components/nutrition-week';
import { ThemedText } from '@/components/themed-text';
import {
  Button,
  Card,
  EntryRow,
  Heading,
  IconButton,
  LinkRow,
  List,
  Row,
  Screen,
  Segments,
} from '@/components/ui';
import { WaterLog } from '@/components/water-log';
import { confirmDelete } from '@/lib/confirm';
import { formatDay, isSameDay, useNow } from '@/lib/dates';
import {
  describeFood,
  foods,
  formatMacros,
  getTotals,
  MEAL_ICONS,
  MEALS,
  type Meal,
} from '@/lib/nutrition';

const VIEWS = ['Overview', 'Meals', 'Foods'] as const;

export default function NutritionScreen() {
  const now = useNow();
  const [view, setView] = useState<(typeof VIEWS)[number]>('Overview');
  // Null follows today, so the screen moves on by itself after midnight.
  const [pickedDay, setPickedDay] = useState<Date | null>(null);
  const day = pickedDay ?? now;

  return (
    <Screen
      eyebrow={view === 'Foods' ? undefined : formatDay(day)}
      title="Nutrition"
      right={
        <IconButton
          filled
          name="target"
          label="Goals and targets"
          onPress={() => router.push('/settings/goals')}
        />
      }>
      <Segments options={VIEWS} value={view} onChange={setView} />
      {view === 'Foods' ? (
        <FoodLibrary />
      ) : (
        <>
          <DayStrip
            now={now}
            selected={day}
            onSelect={(date) => setPickedDay(isSameDay(date, now) ? null : date)}
          />
          {view === 'Overview' ? <Overview day={day} /> : <Meals day={day} />}
        </>
      )}
    </Screen>
  );
}

function useMeals(day: Date) {
  const eaten = foods.useAll().filter((food) => isSameDay(food.loggedAt, day));
  return MEALS.map((meal) => ({ meal, items: eaten.filter((food) => food.meal === meal) }));
}

function addFood(meal: Meal, day: Date) {
  router.push({ pathname: '/add-food', params: { meal, day: day.getTime() } });
}

function Overview({ day }: { day: Date }) {
  const meals = useMeals(day);
  return (
    <>
      <DailyNutrition showFibre day={day} />
      <Heading>Meals</Heading>
      <List>
        {meals.map(({ meal, items }) => (
          <LinkRow
            key={meal}
            icon={MEAL_ICONS[meal]}
            iconColor="accent"
            title={meal}
            detail={
              items.length > 0
                ? [...new Set(items.map((food) => food.name))].join(' · ')
                : 'Tap to add food'
            }
            value={items.length > 0 ? `${getTotals(items).kcal.toLocaleString()} kcal` : undefined}
            onPress={() =>
              items.length > 0
                ? router.push({ pathname: '/meal', params: { meal, day: day.getTime() } })
                : addFood(meal, day)
            }
          />
        ))}
      </List>
      <Button
        label="Log food"
        icon="add"
        onPress={() => router.push({ pathname: '/food', params: { day: day.getTime() } })}
      />
      <WaterLog day={day} />
      <NutritionWeek />
    </>
  );
}

function Meals({ day }: { day: Date }) {
  return useMeals(day).map(({ meal, items }) => {
    const totals = getTotals(items);
    return (
      <Card key={meal} style={{ gap: 4 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Heading>{meal}</Heading>
          {items.length > 0 && (
            <ThemedText type="smallBold">{totals.kcal.toLocaleString()} kcal</ThemedText>
          )}
        </Row>
        {items.length > 0 && (
          <ThemedText type="small" themeColor="muted">
            {formatMacros(totals)}
          </ThemedText>
        )}
        {items.map((food) => (
          <EntryRow
            key={food.id}
            title={food.name}
            detail={describeFood(food)}
            onDelete={() =>
              confirmDelete(food.name, () => foods.remove((entry) => entry.id === food.id))
            }
          />
        ))}
        <Button
          secondary
          style={{ marginTop: 8 }}
          label={`Add to ${meal.toLowerCase()}`}
          onPress={() => addFood(meal, day)}
        />
      </Card>
    );
  });
}
