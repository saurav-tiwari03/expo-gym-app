import type { Href } from 'expo-router';

import { isSameDay } from '@/lib/dates';
import { describeMuscles } from '@/lib/exercises';
import { foods, getTotals, type Food } from '@/lib/nutrition';
import { getHistory, groupByExercise, workouts, workoutSets } from '@/lib/workouts';

export type RecentLog = {
  id: string;
  kind: 'workout' | 'food';
  title: string;
  detail: string;
  loggedAt: number;
  /** Only for food. */
  kcal?: number;
  href: Href;
};

/** One item per meal per day. */
function groupMeals(all: Food[]) {
  const meals: Food[][] = [];
  for (const food of all) {
    const meal = meals.find(
      ([first]) => first.meal === food.meal && isSameDay(first.loggedAt, food.loggedAt)
    );
    if (meal) meal.push(food);
    else meals.push([food]);
  }
  return meals;
}

/** Workouts and meals, newest first. */
export function useRecentLogs(): RecentLog[] {
  const history = getHistory(workouts.useAll(), workoutSets.useAll());
  const meals = groupMeals(foods.useAll());

  const logs: RecentLog[] = [
    ...history.map((item) => {
      const exercises = groupByExercise(item.sets).map((group) => group.exercise);
      return {
        id: item.id,
        kind: 'workout' as const,
        title: item.name,
        detail: (item.workout && describeMuscles(exercises)) || exercises.join(' · '),
        loggedAt: item.loggedAt,
        href: { pathname: '/log/details', params: { id: item.id } } as const,
      };
    }),
    ...meals.map((items) => ({
      id: items[0].id,
      kind: 'food' as const,
      title: items[0].meal,
      detail: [...new Set(items.map((food) => food.name))].join(' · '),
      loggedAt: items[items.length - 1].loggedAt,
      kcal: getTotals(items).kcal,
      href: {
        pathname: '/log/meal',
        params: { meal: items[0].meal, day: items[0].loggedAt },
      } as const,
    })),
  ];
  return logs.sort((a, b) => b.loggedAt - a.loggedAt);
}
