import { getWeekDays } from '@/lib/dates';
import { getTotals, type Food } from '@/lib/nutrition';
import { round } from '@/lib/numbers';
import { getNewBest } from '@/lib/progression';
import type { Weight } from '@/lib/weight';
import { getHistory, groupByExercise, type Workout, type WorkoutSet } from '@/lib/workouts';

export type WeekData = {
  workouts: Workout[];
  sets: WorkoutSet[];
  foods: Food[];
  weights: Weight[];
  getSteps: (day: Date) => number;
};

const average = (values: number[]) =>
  values.length > 0 ? values.reduce((total, value) => total + value, 0) / values.length : null;

/** Totals for the Monday to Sunday that contains `date`. Averages skip days with nothing logged. */
export function getWeek(date: Date, data: WeekData) {
  const days = getWeekDays(date);
  const start = days[0].getTime();
  const end = new Date(days[6]).setHours(24, 0, 0, 0);
  const isInWeek = ({ loggedAt }: { loggedAt: number }) => loggedAt >= start && loggedAt < end;

  const eaten = data.foods.filter(isInWeek);
  const daily = days
    .map((day) => eaten.filter((food) => new Date(food.loggedAt).getDay() === day.getDay()))
    .filter((items) => items.length > 0)
    .map(getTotals);
  const sets = data.sets.filter(isInWeek);
  const earlier = data.sets.filter((set) => set.loggedAt < start);
  const weighed = data.weights.filter(isInWeek);
  // Compared with the last weight before this week, or the first in it without one.
  const from = data.weights.findLast((weight) => weight.loggedAt < start) ?? weighed[0];
  const to = weighed.at(-1);

  return {
    days,
    workouts: getHistory(data.workouts, data.sets).filter(isInWeek).length,
    kcal: average(daily.map((totals) => totals.kcal)),
    protein: average(daily.map((totals) => totals.protein)),
    steps: average(days.map(data.getSteps).filter((steps) => steps > 0)),
    kg: to?.kg ?? null,
    weightChange: from && to && from !== to ? round(to.kg - from.kg, 1) : null,
    bests: groupByExercise(sets).flatMap(({ exercise, sets: done }) => {
      const best = getNewBest(
        done,
        earlier.filter((set) => set.exercise === exercise)
      );
      return best ? [best] : [];
    }),
  };
}

export type Week = ReturnType<typeof getWeek>;

export const isEmptyWeek = (week: Week) =>
  week.workouts === 0 && week.kcal === null && week.steps === null && week.kg === null;
