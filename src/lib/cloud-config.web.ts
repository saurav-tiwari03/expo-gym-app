import type { CloudConfig } from '@/lib/cloud-config.types';

// Browsers have no keychain, so this is only remembered until the page reloads.
let saved: CloudConfig | null = null;

export const getCloudConfig = async () => saved;
export async function saveCloudConfig(config: CloudConfig) {
  saved = config;
}
export async function removeCloudConfig() {
  saved = null;
}
