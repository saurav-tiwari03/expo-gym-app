import { useState } from 'react';
import { Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, IconButton, Row, Screen } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { APP_NAME } from '@/lib/app-name';
import { formatTime } from '@/lib/dates';
import {
  remindersSupported,
  requestReminderPermission,
  sendTestNotification,
  syncReminders,
  TEST_DELAY_SECONDS,
} from '@/lib/reminders';
import { settings } from '@/lib/settings';

const REMINDERS = [
  { key: 'workoutReminder', title: 'Workout', detail: 'Once a day', start: '18:00' },
  { key: 'mealReminder', title: 'Meals', detail: 'Once a day, to log what you ate', start: '20:30' },
  { key: 'waterReminder', title: 'Water', detail: 'Every 2 hours until 9 pm', start: '09:00' },
] as const;

const STEP_MINUTES = 30;
const NOT_ALLOWED =
  `Notifications are off. Turn them on for ${APP_NAME} in the iPhone Settings app.`;

function shift(time: string, minutes: number) {
  const [hour, minute] = time.split(':').map(Number);
  const total = (hour * 60 + minute + minutes + 24 * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function toDate(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return new Date(2000, 0, 1, hour, minute);
}

export default function RemindersScreen() {
  const saved = settings.useValue();
  const [problem, setProblem] = useState('');
  const [tested, setTested] = useState(false);

  async function change(key: (typeof REMINDERS)[number]['key'], time: string | null) {
    setProblem('');
    try {
      if (time !== null && !(await requestReminderPermission())) {
        setProblem(NOT_ALLOWED);
        return;
      }
      settings.update({ [key]: time });
      await syncReminders();
    } catch {
      setProblem('The reminder couldn’t be set. Try again.');
    }
  }

  async function test() {
    setProblem('');
    setTested(false);
    try {
      if (!(await requestReminderPermission())) {
        setProblem(NOT_ALLOWED);
        return;
      }
      await sendTestNotification();
      setTested(true);
    } catch {
      setProblem('The test couldn’t be sent. Try again.');
    }
  }

  return (
    <Screen>
      {!remindersSupported && (
        <ThemedText type="small" themeColor="muted">
          Reminders only work in the phone app.
        </ThemedText>
      )}
      {REMINDERS.map(({ key, title, detail, start }) => {
        const time = saved[key];
        return (
          <Card key={key}>
            <Row>
              <View style={{ flex: 1 }}>
                <Heading>{title}</Heading>
                <ThemedText type="small" themeColor="muted">
                  {detail}
                </ThemedText>
              </View>
              <Switch
                accessibilityLabel={`${title} reminder`}
                value={time !== null}
                disabled={!remindersSupported}
                onValueChange={(on) => change(key, on ? start : null)}
                trackColor={{ true: Colors.accent, false: Colors.raised }}
              />
            </Row>
            {time !== null && (
              <Row style={{ justifyContent: 'space-between' }}>
                <IconButton
                  name="minus"
                  label="30 minutes earlier"
                  onPress={() => change(key, shift(time, -STEP_MINUTES))}
                />
                <ThemedText type="smallBold">
                  {key === 'waterReminder' ? 'From ' : ''}
                  {formatTime(toDate(time))}
                </ThemedText>
                <IconButton
                  name="add"
                  label="30 minutes later"
                  onPress={() => change(key, shift(time, STEP_MINUTES))}
                />
              </Row>
            )}
          </Card>
        );
      })}
      <Card>
        <Heading>Test notification</Heading>
        <ThemedText type="small" themeColor="muted">
          Arrives {TEST_DELAY_SECONDS} seconds after you tap. Lock your phone to see it there.
        </ThemedText>
        <Button
          secondary
          label="Send test notification"
          icon="bell"
          disabled={!remindersSupported}
          onPress={test}
        />
        {tested && (
          <ThemedText type="small" accessibilityLiveRegion="polite">
            On its way. If nothing shows up, check that Focus is off and that {APP_NAME} may send
            notifications in the iPhone Settings app.
          </ThemedText>
        )}
      </Card>
      {problem !== '' && <ThemedText accessibilityLiveRegion="polite">{problem}</ThemedText>}
    </Screen>
  );
}
