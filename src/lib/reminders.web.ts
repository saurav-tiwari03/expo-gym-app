/** Browsers can't schedule notifications. */
export const remindersSupported = false;

export async function requestReminderPermission() {
  return false;
}

export async function syncReminders() {}

export const TEST_DELAY_SECONDS = 5;

export async function sendTestNotification() {}

export async function scheduleRestAlert(_endsAt: number) {}

export async function cancelRestAlert() {}
