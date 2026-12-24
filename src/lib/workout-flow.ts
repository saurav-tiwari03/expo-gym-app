import { useSegments } from 'expo-router';

/**
 * The workout screens exist inside the Workout tab and over the whole app, so they slide in from
 * wherever you are instead of jumping to another tab. This gives the prefix of the set you are in.
 */
export function useWorkoutBase(): '' | '/workout' {
  const segments: string[] = useSegments();
  return segments.includes('workout') ? '/workout' : '';
}

const SLIDE_MS = 400;

/** Waits for the page to slide away, so its content doesn't change on the way out. */
export function afterSlide(action: () => void) {
  setTimeout(action, SLIDE_MS);
}
