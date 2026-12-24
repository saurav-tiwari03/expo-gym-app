import type { StepAccess } from '@/lib/pedometer';

/** Browsers can't count steps. */
export async function getStepAccess(): Promise<StepAccess> {
  return 'unavailable';
}

export async function requestStepAccess() {}

export async function readSteps(_start: Date, _end: Date) {
  return 0;
}
