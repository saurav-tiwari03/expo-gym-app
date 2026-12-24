import { router } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, LinkRow, List, Screen } from '@/components/ui';
import { APP_NAME } from '@/lib/app-name';
import { pickBackup, shareBackup } from '@/lib/backup-file';
import { disconnectCloud } from '@/lib/cloud-backup';
import { confirm } from '@/lib/confirm';
import { removeGeminiKey } from '@/lib/gemini-key';
import { deleteAllProgressPhotos } from '@/lib/progress-photos';
import { restart } from '@/lib/restart';
import { clearAllData, createBackup, isBackup, restoreBackup } from '@/lib/storage';

export default function DataScreen() {
  const [message, setMessage] = useState('');

  async function exportData() {
    setMessage('');
    try {
      const now = new Date();
      const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
        .map((part) => String(part).padStart(2, '0'))
        .join('-');
      await shareBackup(`gym-tracker-${day}.json`, JSON.stringify(createBackup()));
    } catch {
      setMessage('The backup couldn’t be exported. Try again.');
    }
  }

  async function restore() {
    setMessage('');
    try {
      const text = await pickBackup();
      if (text === null) return;
      const backup: unknown = JSON.parse(text);
      if (!isBackup(backup)) throw new Error('Not a backup');
      confirm({
        title: 'Restore this backup?',
        message: 'It replaces everything in the app now.',
        action: 'Restore',
        onConfirm: () => {
          restoreBackup(backup);
          void restart();
        },
      });
    } catch {
      setMessage('That file isn’t a Gym Tracker backup.');
    }
  }

  function clear() {
    confirm({
      title: 'Clear all data?',
      message: 'Workouts, food, weight, progress photos and settings are deleted. This can’t be undone.',
      action: 'Clear everything',
      onConfirm: () => {
        clearAllData();
        deleteAllProgressPhotos();
        // Disconnected too, or the empty app would be sent as today's backup.
        void Promise.allSettled([removeGeminiKey(), disconnectCloud()]).then(restart);
      },
    });
  }

  return (
    <Screen>
      <List>
        <LinkRow
          icon="data"
          iconColor="accent"
          title="Cloud backup"
          detail="Automatic, on your own server"
          onPress={() => router.push('/settings/cloud')}
        />
      </List>
      <Card>
        <Heading>Export</Heading>
        <ThemedText type="small" themeColor="muted">
          Your data is only on this phone, inside {APP_NAME}. Deleting {APP_NAME} deletes it, so
          save a copy now and then. Progress photos aren’t included.
        </ThemedText>
        <Button label="Export backup" onPress={exportData} />
      </Card>
      <Card>
        <Heading>Restore</Heading>
        <ThemedText type="small" themeColor="muted">
          Pick a backup file. It replaces everything in the app.
        </ThemedText>
        <Button secondary label="Choose file" onPress={restore} />
      </Card>
      <Card>
        <Heading>Clear data</Heading>
        <ThemedText type="small" themeColor="muted">
          Deletes everything on this phone and starts fresh. Copies on your server stay there.
        </ThemedText>
        <Button secondary label="Clear all data" onPress={clear} />
      </Card>
      {message !== '' && <ThemedText accessibilityLiveRegion="polite">{message}</ThemedText>}
    </Screen>
  );
}
