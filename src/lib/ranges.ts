import { formatShortDay } from '@/lib/dates';

export const RANGES = ['Week', 'Month', '3M', 'Year'] as const;
export type Range = (typeof RANGES)[number];

/** `days` counts back from today. Bars group `bucketDays` days together. */
const SPANS: Record<Range, { days: number; bucketDays: number; label: string }> = {
  Week: { days: 7, bucketDays: 1, label: 'this week' },
  Month: { days: 30, bucketDays: 1, label: 'this month' },
  '3M': { days: 91, bucketDays: 7, label: 'in 3 months' },
  Year: { days: 364, bucketDays: 28, label: 'this year' },
};

export function getRangeLabel(range: Range) {
  return SPANS[range].label;
}

export type ChartPoint = {
  /** Position from 0 (left) to 1 (right). */
  x: number;
  value: number;
  label: string;
};

export type ChartTick = { x: number; label: string };

function dayNumber(date: Date | number) {
  const value = new Date(date);
  return Math.round(
    Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / (24 * 60 * 60 * 1000)
  );
}

function daysAgo(now: Date, days: number) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
}

/** 0 for the first day of the range, or negative when before it. */
function getDayIndex(loggedAt: number, range: Range, now: Date) {
  return dayNumber(loggedAt) - dayNumber(now) + SPANS[range].days - 1;
}

export function inRange<T extends { loggedAt: number }>(entries: T[], range: Range, now: Date) {
  return entries.filter((entry) => {
    const index = getDayIndex(entry.loggedAt, range, now);
    return index >= 0 && index < SPANS[range].days;
  });
}

/** One point per day, using the day's last entry. */
export function toLine<T extends { loggedAt: number }>(
  entries: T[],
  range: Range,
  now: Date,
  getValue: (entry: T) => number
) {
  const { days } = SPANS[range];
  const byDay = new Map<number, ChartPoint>();
  for (const entry of inRange(entries, range, now)) {
    const index = getDayIndex(entry.loggedAt, range, now);
    byDay.set(index, {
      x: index / (days - 1),
      value: getValue(entry),
      label: formatShortDay(entry.loggedAt),
    });
  }
  const points = [...byDay.values()].sort((a, b) => a.x - b.x);

  const count = range === 'Week' ? 7 : 4;
  const ticks: ChartTick[] = Array.from({ length: count }, (_, i) => {
    const index = Math.round((i / (count - 1)) * (days - 1));
    return { x: index / (days - 1), label: formatTick(daysAgo(now, days - 1 - index), range) };
  });
  return { points, ticks };
}

/** One bar per day, week or month. `getValue` turns the entries in a bar into its height. */
export function toBars<T extends { loggedAt: number }>(
  entries: T[],
  range: Range,
  now: Date,
  getValue: (entries: T[]) => number
) {
  const { days, bucketDays } = SPANS[range];
  const count = days / bucketDays;
  const buckets = Array.from({ length: count }, () => [] as T[]);
  for (const entry of inRange(entries, range, now)) {
    buckets[Math.floor(getDayIndex(entry.loggedAt, range, now) / bucketDays)].push(entry);
  }

  const points: ChartPoint[] = buckets.map((bucket, i) => {
    const start = daysAgo(now, days - 1 - i * bucketDays);
    const end = daysAgo(now, days - (i + 1) * bucketDays);
    return {
      x: (i + 0.5) / count,
      value: bucket.length > 0 ? getValue(bucket) : 0,
      label:
        bucketDays === 1
          ? formatShortDay(start)
          : `${formatShortDay(start)} – ${formatShortDay(end)}`,
    };
  });

  const step = range === 'Week' ? 1 : Math.ceil(count / 5);
  const ticks: ChartTick[] = points.flatMap(({ x }, i) =>
    i % step === 0
      ? { x, label: formatTick(daysAgo(now, days - 1 - i * bucketDays), range) }
      : []
  );
  return { points, ticks };
}

function formatTick(date: Date, range: Range) {
  if (range === 'Week') return date.toLocaleDateString(undefined, { weekday: 'short' });
  return formatShortDay(date);
}
