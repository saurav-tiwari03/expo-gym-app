import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Field, Heading, LinkRow, List, Row, Screen } from '@/components/ui';
import {
  backUpToCloud,
  cloud,
  CloudError,
  connectCloud,
  disconnectCloud,
  listCloudCopies,
  restoreFromCloud,
  type CloudCopy,
  type CloudProblem,
} from '@/lib/cloud-backup';
import { getCloudConfig } from '@/lib/cloud-config';
import { confirm } from '@/lib/confirm';
import { formatRecentDay, formatTime, useNow } from '@/lib/dates';
import { restart } from '@/lib/restart';

const PROBLEMS: Record<CloudProblem, string> = {
  address: 'That address doesn’t look right. It should look like https://your-server.vercel.app',
  key: 'The server didn’t accept that key.',
  offline: 'Couldn’t reach the server. Check the address and your internet.',
  failed: 'The server had a problem. Try again in a minute.',
};

const describe = (error: unknown) =>
  PROBLEMS[error instanceof CloudError ? error.problem : 'failed'];

export default function CloudScreen() {
  /** Undefined until the keychain has been read. */
  const [connected, setConnected] = useState<boolean>();
  const [copies, setCopies] = useState<CloudCopy[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getCloudConfig().then(
      (config) => {
        setConnected(config !== null);
        if (config) {
          listCloudCopies().then(setCopies, (error) => setMessage(describe(error)));
        }
      },
      () => setConnected(false)
    );
  }, []);

  async function run(task: () => Promise<void>) {
    Keyboard.dismiss();
    setMessage('');
    setBusy(true);
    try {
      await task();
    } catch (error) {
      setMessage(describe(error));
    }
    setBusy(false);
  }

  if (connected === undefined) return <Screen />;
  return (
    <Screen>
      {connected ? (
        <Connected
          copies={copies}
          busy={busy}
          onBackUp={() =>
            run(async () => {
              await backUpToCloud();
              setMessage('Backed up.');
              setCopies(await listCloudCopies());
            })
          }
          onRestore={(day) =>
            run(async () => {
              await restoreFromCloud(day);
              await restart();
            })
          }
          onDisconnect={() =>
            run(async () => {
              await disconnectCloud();
              setConnected(false);
              setCopies([]);
            })
          }
        />
      ) : (
        <Connect
          busy={busy}
          onConnect={(address, key) =>
            run(async () => {
              setCopies(await connectCloud(address, key));
              setConnected(true);
            })
          }
        />
      )}
      {message !== '' && <ThemedText accessibilityLiveRegion="polite">{message}</ThemedText>}
      <ThemedText type="small" themeColor="muted">
        Progress photos and your Gemini key aren’t included.
      </ThemedText>
    </Screen>
  );
}

function Connect({
  busy,
  onConnect,
}: {
  busy: boolean;
  onConnect: (address: string, key: string) => void;
}) {
  const [address, setAddress] = useState('');
  const [key, setKey] = useState('');
  return (
    <Card>
      <Heading>Connect your server</Heading>
      <ThemedText type="small" themeColor="muted">
        Saves a copy of your data on your own backup server, so you can get it back on a new phone.
      </ThemedText>
      <Row>
        <Field
          label="Server address"
          value={address}
          onChangeText={setAddress}
          placeholder="https://your-server.vercel.app"
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </Row>
      <Row>
        <Field
          label="Backup key"
          value={key}
          onChangeText={setKey}
          placeholder="The BACKUP_KEY you made"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
        />
      </Row>
      <Button
        label={busy ? 'Connecting…' : 'Connect'}
        disabled={busy || address.trim() === '' || key.trim() === ''}
        onPress={() => onConnect(address, key)}
      />
    </Card>
  );
}

function Connected({
  copies,
  busy,
  onBackUp,
  onRestore,
  onDisconnect,
}: {
  copies: CloudCopy[];
  busy: boolean;
  onBackUp: () => void;
  onRestore: (day: string) => void;
  onDisconnect: () => void;
}) {
  const now = useNow();
  const { automatic, savedAt } = cloud.useValue();
  const formatWhen = (time: Date | number) => `${formatRecentDay(time, now)}, ${formatTime(time)}`;

  function getStatus() {
    if (savedAt !== null) return `Last backup: ${formatWhen(savedAt)}. New changes go by themselves.`;
    if (automatic) return 'New changes are backed up by themselves.';
    return copies.length > 0
      ? 'Connected. New phone? Restore a copy below first. Otherwise, tap Back up now.'
      : 'Connected. Tap Back up now to make the first copy and turn on automatic backups.';
  }

  return (
    <>
      <Card>
        <Heading>{automatic ? 'Cloud backup is on' : 'Cloud backup'}</Heading>
        <ThemedText type="small" themeColor="muted">
          {getStatus()}
        </ThemedText>
        <Button label={busy ? 'Working…' : 'Back up now'} disabled={busy} onPress={onBackUp} />
        <Button
          secondary
          label="Disconnect"
          disabled={busy}
          onPress={() =>
            confirm({
              title: 'Disconnect the server?',
              message: 'Backups stop. The copies already on the server stay there.',
              action: 'Disconnect',
              onConfirm: onDisconnect,
            })
          }
        />
      </Card>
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
                      onConfirm: () => onRestore(copy.day),
                    })
                  }
                />
              );
            })}
          </List>
        </>
      )}
    </>
  );
}
