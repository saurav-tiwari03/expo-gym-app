import { NutritionSummary } from '@/components/nutrition-summary';
import { ThemedText } from '@/components/themed-text';
import { Card, Heading, Row } from '@/components/ui';
import { isSameDay } from '@/lib/dates';
import { foods, getTotals } from '@/lib/nutrition';
import { settings } from '@/lib/settings';

/** A day's calories and macros, and how many calories are left. */
export function DailyNutrition({ day, showFibre }: { day: Date; showFibre?: boolean }) {
  const goals = settings.useValue();
  const items = foods.useAll().filter((food) => isSameDay(food.loggedAt, day));
  const remaining = goals.kcal - getTotals(items).kcal;

  return (
    <Card>
      <Heading>Daily nutrition</Heading>
      <NutritionSummary items={items} showFibre={showFibre} />
      <Row style={{ justifyContent: 'space-between' }}>
        <ThemedText type="small">
          {remaining >= 0 ? 'Calories remaining' : 'Over your goal by'}
        </ThemedText>
        <ThemedText type="smallBold">{Math.abs(remaining).toLocaleString()} kcal</ThemedText>
      </Row>
    </Card>
  );
}
