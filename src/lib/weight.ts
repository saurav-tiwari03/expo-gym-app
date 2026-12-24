import { round } from '@/lib/numbers';
import { createEntryList, type Entry } from '@/lib/storage';

export type Weight = Entry & { kg: number };

export const weights = createEntryList<Weight>('weights.v1', (entry) =>
  Number.isFinite(entry.kg)
);

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Change in kg over the last seven days, or null without two entries to compare. */
export function getWeeklyChange(entries: Weight[], now: Date) {
  const recent = entries.filter((entry) => entry.loggedAt > now.getTime() - WEEK_MS);
  if (recent.length < 2) return null;
  return round(recent[recent.length - 1].kg - recent[0].kg, 1);
}

export function formatWeeklyChange(change: number | null) {
  if (change === null) return null;
  if (change === 0) return 'No change this week';
  return `${change < 0 ? '↓' : '↑'} ${Math.abs(change)} kg this week`;
}
