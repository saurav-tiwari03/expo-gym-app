import { createEntryList, type Entry } from '@/lib/storage';

export const PARTS = ['Waist', 'Chest', 'Arms', 'Thighs', 'Hips'] as const;
export type Part = (typeof PARTS)[number];

export type Measurement = Entry & { part: Part; cm: number };

export const measurements = createEntryList<Measurement>(
  'measurements.v1',
  (entry) => PARTS.includes(entry.part) && Number.isFinite(entry.cm)
);
