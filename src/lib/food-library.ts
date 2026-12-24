import { round } from '@/lib/numbers';
import {
  foods,
  isNutrition,
  scaleNutrition,
  type Food,
  type Meal,
  type Nutrition,
} from '@/lib/nutrition';
import { createEntryList, createObject, type Entry } from '@/lib/storage';

/** Nutrition for one `serving`. */
export type LibraryFood = Nutrition & {
  name: string;
  serving: string;
  emoji?: string;
  /** A second way to measure it, and how much of that is in one `serving`. */
  other?: FoodUnit;
};
export type FoodUnit = { label: string; perServing: number };
export type CustomFood = Entry & LibraryFood;

type BuiltIn = [
  emoji: string,
  name: string,
  serving: string,
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  fibre: number,
  /** Either the grams in one serving, or a household measure and its size in g or ml. */
  other: [unit: string, size: number],
];

/** Typical values. Brands and recipes vary, so add your own food for exact numbers. */
const BUILT_IN: BuiltIn[] = [
  ['🥚', 'Boiled Egg', '1 piece', 78, 6.3, 0.6, 5.3, 0, ['g', 50]],
  ['🥣', 'Oats', '100 g', 389, 16.9, 66.3, 6.9, 10.6, ['serving', 40]],
  ['🍚', 'Cooked Rice', '100 g', 130, 2.7, 28.2, 0.3, 0.4, ['cup', 158]],
  ['🍗', 'Chicken Breast', '100 g', 165, 31, 0, 3.6, 0, ['serving', 120]],
  ['🍌', 'Banana', '1 medium', 105, 1.3, 27, 0.4, 3.1, ['g', 118]],
  ['🥛', 'Milk (Toned)', '250 ml', 145, 7.5, 11.8, 7.5, 0, ['cup', 240]],
  ['🍎', 'Apple', '1 medium', 95, 0.5, 25, 0.3, 4.4, ['g', 182]],
  ['🫓', 'Roti', '1 piece', 120, 3.1, 18.3, 3.7, 3.9, ['g', 40]],
  ['🍲', 'Cooked Dal', '100 g', 116, 9, 20, 0.4, 7.9, ['cup', 198]],
  ['🧀', 'Paneer', '100 g', 299, 19, 4, 23, 0, ['serving', 50]],
  ['🥛', 'Whole Milk', '250 ml', 152, 8, 12, 8, 0, ['cup', 240]],
  ['🥛', 'Plain Curd', '100 g', 61, 3.5, 4.7, 3.3, 0, ['cup', 245]],
  ['🥛', 'Greek Yogurt, Fat Free', '100 g', 59, 10, 3.6, 0.4, 0, ['serving', 170]],
  ['🥜', 'Peanut Butter', '1 tbsp', 94, 3.6, 3.5, 8, 0.8, ['g', 16]],
  ['🌰', 'Almonds', '10 pieces', 70, 2.5, 2.6, 6, 1.5, ['g', 12]],
  ['🍊', 'Orange', '1 medium', 62, 1.2, 15.4, 0.2, 3.1, ['g', 131]],
  ['🍞', 'Whole Wheat Bread', '1 slice', 81, 4, 13.8, 1.1, 1.9, ['g', 32]],
  ['🥔', 'Boiled Potato', '100 g', 87, 1.9, 20, 0.1, 1.8, ['medium', 150]],
  ['🍠', 'Boiled Sweet Potato', '100 g', 76, 1.4, 17.7, 0.1, 2.5, ['medium', 150]],
  ['🍝', 'Cooked Pasta', '100 g', 158, 5.8, 31, 0.9, 1.8, ['cup', 140]],
  ['🫘', 'Cooked Chickpeas', '100 g', 164, 8.9, 27.4, 2.6, 7.6, ['cup', 164]],
  ['🫘', 'Cooked Kidney Beans', '100 g', 127, 8.7, 22.8, 0.5, 6.4, ['cup', 177]],
  ['🧊', 'Tofu', '100 g', 76, 8, 1.9, 4.8, 0.3, ['serving', 85]],
  ['🍣', 'Cooked Salmon', '100 g', 206, 22, 0, 12, 0, ['serving', 120]],
  ['🐟', 'Tuna in Water', '100 g', 116, 26, 0, 0.8, 0, ['serving', 85]],
  ['🥚', 'Egg White', '1 piece', 17, 3.6, 0.2, 0.1, 0, ['g', 33]],
  ['🥦', 'Cooked Broccoli', '100 g', 35, 2.4, 7.2, 0.4, 3.3, ['cup', 156]],
  ['🥑', 'Avocado', '1 half', 160, 2, 8.5, 14.7, 6.7, ['g', 100]],
  ['🫒', 'Olive Oil', '1 tbsp', 119, 0, 0, 13.5, 0, ['g', 13.5]],
  ['🧈', 'Ghee', '1 tsp', 45, 0, 0, 5, 0, ['g', 5]],
];

/** Typical label values. The shake is one scoop of whey in 250 ml of toned milk. */
const SUPPLEMENTS: BuiltIn[] = [
  ['🥤', 'Whey Protein', '1 scoop', 120, 24, 3, 1.5, 0, ['g', 30]],
  ['🥤', 'Whey Protein Shake with Milk', '1 shake', 265, 31.5, 14.8, 9, 0, ['g', 285]],
  ['🥤', 'Whey Isolate', '1 scoop', 110, 26, 1, 0.5, 0, ['g', 30]],
  ['🥤', 'Casein Protein', '1 scoop', 120, 24, 4, 1, 0, ['g', 33]],
  ['🌱', 'Plant Protein', '1 scoop', 120, 22, 4, 2.5, 1, ['g', 33]],
  ['💪', 'Mass Gainer', '100 g', 385, 15, 78, 2, 2, ['scoop', 50]],
  ['🍫', 'Protein Bar', '1 bar', 210, 20, 22, 7, 5, ['g', 60]],
  ['⚡', 'Creatine', '5 g', 0, 0, 0, 0, 0, ['scoop', 5]],
  ['⚡', 'Pre-Workout', '1 scoop', 10, 0, 2, 0, 0, ['g', 10]],
  ['🧃', 'BCAA', '1 scoop', 10, 0, 2, 0, 0, ['g', 10]],
  ['🐟', 'Fish Oil', '1 capsule', 9, 0, 0, 1, 0, ['g', 1]],
  ['💊', 'Multivitamin', '1 tablet', 0, 0, 0, 0, 0, ['g', 1]],
];

/** Reads "100 g" or "10 pieces". Anything else counts as one serving. */
function parseServing(serving: string): FoodUnit {
  const match = serving.match(/^(\d+(?:[.,]\d+)?)\s*([^\d\s]+)$/);
  const amount = Number(match?.[1].replace(',', '.'));
  if (!match || !(amount > 0)) return { label: 'serving', perServing: 1 };
  const label = match[2].toLowerCase();
  return { label: amount === 1 ? label : label.replace(/([^s])s$/, '$1'), perServing: amount };
}

/** The ways to measure a food, starting with the one its serving uses. */
export function getUnits(food: LibraryFood): FoodUnit[] {
  const main = parseServing(food.serving);
  return food.other ? [main, food.other] : [main];
}

export const isMetric = (label: string) => label === 'g' || label === 'ml';

/** "150 g", "2 pieces", "1.5 medium" */
export function formatAmount(amount: number, label: string) {
  const hasPlural = ['piece', 'serving', 'cup', 'slice', 'scoop', 'shake', 'bar', 'capsule', 'tablet'].includes(label);
  return `${round(amount, 2)} ${label}${hasPlural && amount !== 1 ? 's' : ''}`;
}

const supplementNames = new Set(SUPPLEMENTS.map(([, name]) => name));

export const isSupplement = (food: LibraryFood) => supplementNames.has(food.name);

export const COMMON_FOODS: LibraryFood[] = [...BUILT_IN, ...SUPPLEMENTS].map(
  ([emoji, name, serving, kcal, protein, carbs, fat, fibre, [label, size]]) => ({
    emoji,
    name,
    serving,
    kcal,
    protein,
    carbs,
    fat,
    fibre,
    other: {
      label,
      perServing: label === 'g' ? size : parseServing(serving).perServing / size,
    },
  })
);

export const customFoods = createEntryList<CustomFood>(
  'custom-foods.v1',
  (food) =>
    typeof food.name === 'string' && typeof food.serving === 'string' && isNutrition(food)
);

export const favorites = createObject('favorites.v1', { names: [] as string[] });

export function toggleFavorite(name: string) {
  const { names } = favorites.get();
  favorites.set({
    names: names.includes(name) ? names.filter((item) => item !== name) : [name, ...names],
  });
}

/** Foods you logged, most recent first, each with the nutrition of one serving. */
export function getRecentFoods(logged: Food[], library: LibraryFood[]): LibraryFood[] {
  const names = [...new Set(logged.map((food) => food.name).reverse())].filter(
    (name) => name !== QUICK_ADD
  );
  return names.flatMap((name) => {
    const known = library.find((food) => food.name === name);
    if (known) return known;
    const entry = logged.findLast((food) => food.name === name);
    return entry ? { ...entry, serving: entry.serving ?? '1 serving' } : [];
  });
}

export function useFoodLibrary(): LibraryFood[] {
  const custom = customFoods.useAll();
  return [...[...custom].reverse(), ...COMMON_FOODS];
}

const QUICK_ADD = 'Quick add';

/** Logs calories without a food. */
export function quickAdd(kcal: number, meal: Meal, loggedAt: number) {
  const [added] = foods.add({ meal, loggedAt, name: QUICK_ADD, emoji: '⚡', kcal, protein: 0, carbs: 0, fat: 0 });
  return added.id;
}

/** `factor` is how many of the food's servings were eaten; `serving` describes that amount. */
export function logFood(
  food: LibraryFood,
  factor: number,
  serving: string,
  meal: Meal,
  loggedAt: number
) {
  foods.add({
    meal,
    loggedAt,
    name: food.name,
    emoji: food.emoji,
    serving,
    ...scaleNutrition(food, factor),
  });
}
