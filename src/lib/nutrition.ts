import { createEntryList, type Entry } from '@/lib/storage';

export const MEALS = ['Breakfast', 'Lunch', 'Snacks', 'Dinner', 'Supplements', 'Others'] as const;
export type Meal = (typeof MEALS)[number];

export type Nutrition = {
  kcal: number;
  /** Grams. */
  protein: number;
  carbs: number;
  fat: number;
  /** Missing for foods saved before the app tracked fibre. */
  fibre?: number;
};

export type Food = Entry &
  Nutrition & { meal: Meal; name: string; serving?: string; emoji?: string };

export type Water = Entry & { ml: number };

export function isNutrition(value: Nutrition) {
  return [value.kcal, value.protein, value.carbs, value.fat].every(Number.isFinite);
}

export const foods = createEntryList<Food>(
  'foods.v1',
  (food) => MEALS.includes(food.meal) && typeof food.name === 'string' && isNutrition(food)
);

export const water = createEntryList<Water>('water.v1', (drink) => Number.isFinite(drink.ml));

export function getTotals(items: Nutrition[]): Nutrition {
  const sum = (key: keyof Nutrition) =>
    Math.round(items.reduce((total, item) => total + (item[key] ?? 0), 0));
  return {
    kcal: sum('kcal'),
    protein: sum('protein'),
    carbs: sum('carbs'),
    fat: sum('fat'),
    fibre: sum('fibre'),
  };
}

export function formatMacros({ protein, carbs, fat }: Nutrition) {
  return `P ${Math.round(protein)} g · C ${Math.round(carbs)} g · F ${Math.round(fat)} g`;
}

export function getMealForTime(now: Date): Meal {
  const hour = now.getHours();
  if (hour < 11) return 'Breakfast';
  if (hour < 15) return 'Lunch';
  return hour < 18 ? 'Snacks' : 'Dinner';
}

export function scaleNutrition(value: Nutrition, factor: number): Nutrition {
  return {
    kcal: value.kcal * factor,
    protein: value.protein * factor,
    carbs: value.carbs * factor,
    fat: value.fat * factor,
    fibre: value.fibre === undefined ? undefined : value.fibre * factor,
  };
}

/** "100 g · 389 kcal" */
export function describeFood({ serving, kcal }: { serving?: string; kcal: number }) {
  return `${serving ? `${serving} · ` : ''}${Math.round(kcal).toLocaleString()} kcal`;
}

export const MEAL_ICONS = {
  Breakfast: 'breakfast',
  Lunch: 'lunch',
  Snacks: 'snacks',
  Dinner: 'dinner',
  Supplements: 'supplements',
  Others: 'layers',
} as const satisfies Record<Meal, string>;
