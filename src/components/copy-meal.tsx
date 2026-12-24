import { FoodTile } from '@/components/food-tile';
import { Heading, LinkRow, List } from '@/components/ui';
import { formatRecentDay, getLogTime, isSameDay, useNow } from '@/lib/dates';
import { foods, getTotals, type Food, type Meal } from '@/lib/nutrition';
import { count } from '@/lib/numbers';

const SHOWN = 3;

/** The latest different versions of a meal from before `day`. */
function getEarlierMeals(all: Food[], meal: Meal, day: number) {
  const before = new Date(day).setHours(0, 0, 0, 0);
  const found: Food[][] = [];
  const seen = new Set<string>();
  const items = all.filter((food) => food.meal === meal && food.loggedAt < before);
  while (items.length > 0 && found.length < SHOWN) {
    const latest = items[items.length - 1].loggedAt;
    const start = items.findIndex((food) => isSameDay(food.loggedAt, latest));
    const eaten = items.splice(start);
    const contents = eaten
      .map((food) => `${food.name}|${food.serving}|${food.kcal}`)
      .sort()
      .join();
    if (!seen.has(contents)) found.push(eaten);
    seen.add(contents);
  }
  return found;
}

/** Adds everything from an earlier breakfast, lunch and so on with one tap. */
export function CopyMeal({
  meal,
  day,
  onCopied,
}: {
  meal: Meal;
  day: number;
  onCopied?: (added: Food[]) => void;
}) {
  const now = useNow();
  const earlier = getEarlierMeals(foods.useAll(), meal, day);
  if (earlier.length === 0) return null;

  function copy(eaten: Food[]) {
    const loggedAt = getLogTime(day);
    onCopied?.(foods.add(...eaten.map(({ id: _, ...food }) => ({ ...food, loggedAt }))));
  }

  return (
    <>
      <Heading>Copy an earlier {meal === 'Others' ? 'entry' : meal.toLowerCase()}</Heading>
      <List>
        {earlier.map((eaten) => (
          <LinkRow
            key={eaten[0].id}
            left={<FoodTile emoji={eaten[0].emoji} />}
            title={eaten.map((food) => food.name).join(', ')}
            detail={`${formatRecentDay(eaten[0].loggedAt, now)} · ${count(eaten.length, 'item')}`}
            value={`${getTotals(eaten).kcal.toLocaleString()} kcal`}
            onPress={() => copy(eaten)}
          />
        ))}
      </List>
    </>
  );
}
