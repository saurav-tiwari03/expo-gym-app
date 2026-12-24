import { reloadAppAsync } from 'expo';

import { syncReminders } from '@/lib/reminders';

/** Reminders and colors come from settings, so both need refreshing after replacing the data. */
export async function restart() {
  await syncReminders().catch(() => {});
  await reloadAppAsync('Data replaced');
}
