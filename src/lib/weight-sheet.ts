import { useSyncExternalStore } from 'react';

import type { Weight } from '@/lib/weight';

/** What the weight sheet is open for: a new entry, or one to change. */
type Open = { entry?: Weight };

let current: Open | null = null;
const listeners = new Set<() => void>();

function show(next: Open | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useWeightSheet = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => null
  );

/** Opens the sheet to log your weight, or to change an entry. */
export const openWeightSheet = (entry?: Weight) => show({ entry });
export const closeWeightSheet = () => show(null);
