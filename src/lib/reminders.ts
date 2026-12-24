import * as Notifications from 'expo-notifications';

import { settings } from '@/lib/settings';

export const remindersSupported = true;

const REST_ID = 'rest';
const WATER_EVERY_HOURS = 2;
const WATER_LAST_HOUR = 21;

// Show reminders even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestReminderPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

function schedule(title: string, body: string, hour: number, minute: number) {
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
}

export const TEST_DELAY_SECONDS = 5;

/** Arrives after a few seconds, which leaves time to lock the phone. */
export function sendTestNotification() {
  return Notifications.scheduleNotificationAsync({
    content: { title: 'Gym Tracker', body: 'It works! Your reminders will show up like this.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: TEST_DELAY_SECONDS,
    },
  });
}

async function applyReminders() {
  const { workoutReminder, mealReminder, waterReminder } = settings.get();
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const { identifier } of scheduled) {
    if (identifier !== REST_ID) await Notifications.cancelScheduledNotificationAsync(identifier);
  }
  if (workoutReminder) {
    const [hour, minute] = workoutReminder.split(':').map(Number);
    await schedule('Time to train', 'Your next workout is ready.', hour, minute);
  }
  if (mealReminder) {
    const [hour, minute] = mealReminder.split(':').map(Number);
    await schedule('Log your meals', 'Add what you ate today.', hour, minute);
  }
  if (waterReminder) {
    const [first, minute] = waterReminder.split(':').map(Number);
    await schedule('Drink some water', 'Then log it.', first, minute);
    for (let hour = first + WATER_EVERY_HOURS; hour <= WATER_LAST_HOUR; hour += WATER_EVERY_HOURS) {
      await schedule('Drink some water', 'Then log it.', hour, minute);
    }
  }
}

let queue = Promise.resolve();

function enqueue(task: () => Promise<void>) {
  const run = queue.then(task);
  queue = run.catch(() => {});
  return run;
}

/** Reschedules everything from the saved settings. Runs one at a time so none are doubled. */
export const syncReminders = () => enqueue(applyReminders);

/** Which rest the alert is for, so one you already stopped isn't scheduled late. */
let restEndsAt: number | null = null;

/** Tells you the rest between sets is over, even with the phone locked. */
export function scheduleRestAlert(endsAt: number) {
  restEndsAt = endsAt;
  return enqueue(async () => {
    if (!(await requestReminderPermission())) return;
    // Answering the question can take a while.
    if (restEndsAt !== endsAt || endsAt <= Date.now()) return;
    await Notifications.scheduleNotificationAsync({
      identifier: REST_ID,
      content: { title: 'Rest is over', body: 'Time for your next set.', sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: endsAt },
    });
  });
}

export function cancelRestAlert() {
  restEndsAt = null;
  return enqueue(() => Notifications.cancelScheduledNotificationAsync(REST_ID));
}
