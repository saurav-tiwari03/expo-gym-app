import { useEffect, useState } from 'react';

import { getStepAccess, readSteps, requestStepAccess, type StepAccess } from '@/lib/pedometer';
import { toDateParts, toDateString } from '@/lib/plan';
import { createObject } from '@/lib/storage';

/** The iPhone forgets steps after this many days, so the app saves its own copy. */
const DAYS_KEPT = 7;

/** Steps per day, by "YYYY-MM-DD". */
const saved = createObject('steps.v1', { days: {} as Record<string, number> });

async function syncSteps(now: Date): Promise<StepAccess> {
  const access = await getStepAccess();
  if (access !== 'granted') return access;

  const read = await Promise.all(
    Array.from({ length: DAYS_KEPT + 1 }, async (_, daysAgo) => {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo + 1);
      return [toDateString(start), await readSteps(start, end < now ? end : now)] as const;
    })
  );
  const { days } = saved.get();
  // The oldest day comes back incomplete once the iPhone starts forgetting it, so keep the most.
  const changed = read.filter(([day, count]) => count > (days[day] ?? 0));
  if (changed.length > 0) saved.set({ days: { ...days, ...Object.fromEntries(changed) } });
  return access;
}

/** Saved steps, read again from the iPhone whenever `now` changes. */
export function useSteps(now: Date) {
  const { days } = saved.useValue();
  // Null until the iPhone has answered.
  const [access, setAccess] = useState<StepAccess | null>(null);

  useEffect(() => {
    let current = true;
    syncSteps(now)
      .then((next) => current && setAccess(next))
      // Saved steps still show, and the next minute tries again.
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [now]);

  async function allow() {
    try {
      await requestStepAccess();
      setAccess(await syncSteps(new Date()));
    } catch {
      setAccess('denied');
    }
  }

  return {
    access,
    allow,
    getSteps: (day: Date) => days[toDateString(day)] ?? 0,
    /** One entry per day with steps, oldest first. */
    entries: Object.keys(days)
      .sort()
      .map((key) => {
        const { year, month, day } = toDateParts(key);
        return { loggedAt: new Date(year, month - 1, day, 12).getTime(), steps: days[key] };
      }),
  };
}
