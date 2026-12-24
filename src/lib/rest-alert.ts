import { useEffect } from 'react';
import { Vibration } from 'react-native';

import { cancelRestAlert, scheduleRestAlert } from '@/lib/reminders';
import { session, updateSession } from '@/lib/session';

/** Later than this the rest ended while the app was closed, and the notification already said so. */
const LATE_MS = 2000;

/**
 * Ends the rest between sets: a buzz while the app is open, and a notification that also arrives
 * with the phone locked. Used once, in the root layout, so it works on every screen.
 */
export function useRestAlert() {
  const endsAt = session.useValue()?.restEndsAt ?? null;

  useEffect(() => {
    if (endsAt === null) return;
    void scheduleRestAlert(endsAt).catch(() => {});
    const timer = setInterval(() => {
      if (Date.now() < endsAt) return;
      clearInterval(timer);
      if (Date.now() - endsAt < LATE_MS) Vibration.vibrate();
      updateSession({ restEndsAt: null });
    }, 250);
    return () => {
      clearInterval(timer);
      // Stopped, restarted or discarded before it ran out.
      if (Date.now() < endsAt) void cancelRestAlert().catch(() => {});
    };
  }, [endsAt]);
}
