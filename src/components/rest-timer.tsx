import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { startRest, updateSession } from '@/lib/session';
import { settings } from '@/lib/settings';

function formatSeconds(total: number) {
  const minutes = String(Math.floor(total / 60)).padStart(2, '0');
  return `${minutes}:${String(total % 60).padStart(2, '0')}`;
}

/** Counts down between sets. Tap to start or stop it. */
export function RestTimer({ endsAt }: { endsAt: number | null }) {
  const { restSeconds } = settings.useValue();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [endsAt]);

  const running = endsAt !== null;
  const seconds = running
    ? Math.min(restSeconds, Math.max(0, Math.ceil((endsAt - now) / 1000)))
    : restSeconds;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={running ? `Resting, ${seconds} seconds left. Stop` : 'Start rest timer'}
      onPress={() => (running ? updateSession({ restEndsAt: null }) : startRest())}
      style={[styles.box, running && styles.running]}>
      <ThemedText type="small">Rest</ThemedText>
      <ThemedText themeColor="accent" style={styles.time}>
        {formatSeconds(seconds)}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    minWidth: 84,
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  running: {
    borderColor: Colors.accent,
  },
  time: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
});
