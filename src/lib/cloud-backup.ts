import { useEffect } from 'react';
import { AppState } from 'react-native';

import { getCloudConfig, removeCloudConfig, saveCloudConfig } from '@/lib/cloud-config';
import type { CloudConfig } from '@/lib/cloud-config.types';
import { createBackup, createObject, isBackup, onDataSaved, restoreBackup } from '@/lib/storage';

const TIMEOUT_MS = 30_000;
/** Waits for you to finish logging, and doesn't send more often than this. */
const WAIT_MS = 30_000;
const BETWEEN_MS = 10 * 60_000;

/** About this phone, so it isn't part of the backup. */
export const cloud = createObject(
  'cloud.v1',
  {
    /**
     * Starts after the first backup or restore you make yourself. Otherwise a new phone would
     * send its empty data before you could restore.
     */
    automatic: false,
    savedAt: null as number | null,
    /** Identifies the data last sent, to skip sending it again. */
    sent: '',
  },
  { inBackup: false }
);

export type CloudCopy = { day: string; savedAt: string; size: number };
export type CloudProblem = 'address' | 'key' | 'offline' | 'failed';

export class CloudError extends Error {
  constructor(readonly problem: CloudProblem) {
    super(problem);
  }
}

/** Only home networks may go without https, for trying the server on a laptop. */
const LOCAL = /^http:\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;

function cleanAddress(text: string) {
  const address = text.trim().replace(/\/+$/, '');
  const url = /^https?:\/\//i.test(address) ? address : `https://${address}`;
  const isValid = /^https:\/\/[^\s/]+\.[^\s/]+$/i.test(url) || LOCAL.test(url);
  if (!isValid) throw new CloudError('address');
  return url;
}

async function request<T>({ url, key }: CloudConfig, path: string, body?: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${url}/api/backups${path}`, {
      method: body === undefined ? 'GET' : 'PUT',
      headers: {
        authorization: `Bearer ${key}`,
        ...(body !== undefined && { 'content-type': 'application/json' }),
      },
      body,
      signal: controller.signal,
    }).catch(() => {
      throw new CloudError('offline');
    });
    if (response.status === 401) throw new CloudError('key');
    if (!response.ok) throw new CloudError('failed');
    return await response.json().catch(() => {
      throw new CloudError('failed');
    });
  } finally {
    clearTimeout(timer);
  }
}

async function getConfig() {
  const config = await getCloudConfig();
  if (!config) throw new CloudError('key');
  return config;
}

const list = async (config: CloudConfig) =>
  (await request<{ backups: CloudCopy[] }>(config, '')).backups;

/** Saves the address and key once the server accepts them. */
export async function connectCloud(address: string, key: string) {
  const config = { url: cleanAddress(address), key: key.trim() };
  const copies = await list(config);
  await saveCloudConfig(config);
  return copies;
}

/** The copies on the server stay there. */
export async function disconnectCloud() {
  cloud.set({ automatic: false, savedAt: null, sent: '' });
  await removeCloudConfig();
}

export const listCloudCopies = async () => list(await getConfig());

/** Short and quick to compare. It only has to notice changes, not keep anything safe. */
function identify(text: string) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
  return `${text.length}-${hash}`;
}

export async function backUpToCloud() {
  const body = JSON.stringify(createBackup());
  await request(await getConfig(), '', body);
  cloud.set({ automatic: true, savedAt: Date.now(), sent: identify(body) });
}

/** Replaces everything in the app with that day's copy. */
export async function restoreFromCloud(day: string) {
  const backup = await request<unknown>(await getConfig(), `/${day}`);
  if (!isBackup(backup)) throw new CloudError('failed');
  restoreBackup(backup);
  cloud.update({ automatic: true });
}

let running = false;
let lastTry = 0;

async function backUpIfChanged() {
  const { automatic, sent } = cloud.get();
  if (!automatic || running || identify(JSON.stringify(createBackup())) === sent) return;
  running = true;
  lastTry = Date.now();
  try {
    await backUpToCloud();
  } catch {
    // Offline, most likely. The next change or opening the app tries again.
  } finally {
    running = false;
  }
}

/** Backs up by itself when you open or leave the app, and a while after you log something. */
export function useCloudBackup() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const removeListener = onDataSaved(() => {
      if (timer || !cloud.get().automatic) return;
      const wait = Math.max(WAIT_MS, lastTry + BETWEEN_MS - Date.now());
      timer = setTimeout(() => {
        timer = undefined;
        void backUpIfChanged();
      }, wait);
    });
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'inactive') void backUpIfChanged();
    });
    void backUpIfChanged();
    return () => {
      clearTimeout(timer);
      removeListener();
      subscription.remove();
    };
  }, []);
}
