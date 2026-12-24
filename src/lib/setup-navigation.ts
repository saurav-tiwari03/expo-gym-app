import { router } from 'expo-router';

/** Goes to Today and drops the setup pages, so swiping back can't return to them. */
export function leaveSetup() {
  if (router.canDismiss()) router.dismissAll();
  router.replace('/');
}
