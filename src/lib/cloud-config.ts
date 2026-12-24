import * as SecureStore from 'expo-secure-store';

import type { CloudConfig } from '@/lib/cloud-config.types';

const KEY = 'gym-tracker.cloud';

/** Kept in the iPhone's keychain, so backups never include the key to themselves. */
export async function getCloudConfig(): Promise<CloudConfig | null> {
  const saved = await SecureStore.getItemAsync(KEY);
  return saved ? JSON.parse(saved) : null;
}
export const saveCloudConfig = (config: CloudConfig) =>
  SecureStore.setItemAsync(KEY, JSON.stringify(config));
export const removeCloudConfig = () => SecureStore.deleteItemAsync(KEY);
