import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, LinkRow, List, Screen } from '@/components/ui';
import {
  backUpToCloud,
  cloud,
  describeProblem,
  listCloudCopies,
  restoreFromCloud,
  signOut,
  type CloudCopy,
} from '@/lib/cloud-backup';
import { confirm } from '@/lib/confirm';
import { formatRecentDay, formatTime, useNow } from '@/lib/dates';
import { restart } from '@/lib/restart';

export default function AccountScreen() {
  const now = useNow();
  const { email, automatic, savedAt } = cloud.useValue();
  const [copies, setCopies] = useState<CloudCopy[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (email === null) return;
    listCloudCopies().then(setCopies, (error) => setMessage(describeProblem(error)));
  }, [email, savedAt]);

  async function run(task: () => Promise<void>) {
    setMessage('');
    setBusy(true);
    try {
      await task();
    } catch (error) {
      setMessage(describeProblem(error));
    }
    setBusy(false);
  }

  const formatWhen = (time: Date | number) => `${formatRecentDay(time, now)}, ${formatTime(time)}`;
  const status = message !== '' && (
    <ThemedText accessibilityLiveRegion="polite">{message}</ThemedText>
  );

  if (email === null) {
    return (
      <Screen>
        <Card>
          <Heading>Back up to your account</Heading>
          <ThemedText type="small" themeColor="muted">
            Sign up with your email to keep a copy of your data, so you can get it back on a new
            phone.
          </ThemedText>
          <Button
            label="Continue with email"
            onPress={() => {
              setMessage('');
              router.push({ pathname: '/sign-in', params: { from: 'settings' } });
            }}
          />
        </Card>
        {status}
      </Screen>
    );
  }

  function getStatus() {
    if (savedAt !== null) {
      return `Last backup: ${formatWhen(savedAt)}. New changes go by themselves.`;
    }
    if (automatic) return 'New changes are backed up by themselves.';
    return 'Backups are off. Restore a copy below, or tap Back up now to use this phone’s data.';
  }

  return (
    <Screen>
      <Card>
        <Heading>{email}</Heading>
        <ThemedText type="small" themeColor="muted">
          {getStatus()}
        </ThemedText>
        <Button
          label={busy ? 'Working…' : 'Back up now'}
          disabled={busy}
          onPress={() =>
            run(async () => {
              await backUpToCloud();
              setMessage('Backed up.');
            })
          }
        />
        <Button
          secondary
          label="Sign out"
          disabled={busy}
          onPress={() =>
            confirm({
              title: 'Sign out?',
              message: 'Backups stop. Your data stays on this phone and in your account.',
              action: 'Sign out',
              onConfirm: () => run(signOut),
            })
          }
        />
      </Card>
      {status}
      {copies.length > 0 && (
        <>
          <Heading>Restore a copy</Heading>
          <List>
            {copies.map((copy) => {
              const when = formatWhen(new Date(copy.savedAt));
              return (
                <LinkRow
                  key={copy.day}
                  icon="data"
                  title={when}
                  detail={`${Math.max(Math.round(copy.size / 1000), 1).toLocaleString()} KB`}
                  onPress={() =>
                    confirm({
                      title: 'Restore this copy?',
                      message: `Everything in the app is replaced with the copy from ${when}.`,
                      action: 'Restore',
                      onConfirm: () =>
                        run(async () => {
                          await restoreFromCloud(copy.day);
                          await restart();
                        }),
                    })
                  }
                />
              );
            })}
          </List>
        </>
      )}
      <ThemedText type="small" themeColor="muted">
        Progress photos and your Gemini key aren’t included.
      </ThemedText>
    </Screen>
  );
}
