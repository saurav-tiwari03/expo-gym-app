import { isRunningInExpoGo } from 'expo';

/** The name this app has in the iPhone's Settings. */
export const APP_NAME = isRunningInExpoGo() ? 'Expo Go' : 'Gym Tracker';
