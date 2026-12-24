import { useEffect } from 'react';
import { AppState } from 'react-native';

import { getToken, removeToken, saveToken } from '@/lib/login-token';
import { createBackup, createObject, isBackup, onDataSaved, restoreBackup } from '@/lib/storage';

/** The backup server's address. Without one, the app has no accounts and works as before. */
const SERVER_URL = process.env.EXPO_PUBLIC_SERVER_URL ?? '';
export const hasServer = SERVER_URL !== '';

const TIMEOUT_MS = 30_000;
/** Waits for you to finish logging, and doesn't send more often than this. */
const WAIT_MS = 30_000;
const BETWEEN_MS = 10 * 60_000;

/** About this phone, so it isn't part of the backup. */
export const cloud = createObject(
  'cloud.v1',
  {
    /** Null when signed out. */
    email: null as string | null,
    /** Whether the sign-up page was shown, so it only opens by itself once. */
    asked: false,
    /**
     * Starts once you've chosen between this phone's data and a copy. Otherwise a new phone would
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

const PROBLEMS = {
  email: 'That email doesn’t look right.',
  code: 'That code is wrong or too old. Check it, or send a new one.',
  wait: 'Wait 30 seconds before asking for another code.',
  limit: 'Too many codes for now. Try again in an hour.',
  'not-sent': 'Couldn’t send the email. Check the address and try again.',
  'signed-out': 'You’ve been signed out. Sign in again to keep backing up.',
  offline: 'Couldn’t connect. Check your internet and try again.',
  failed: 'Something went wrong. Try again in a minute.',
};
type Problem = keyof typeof PROBLEMS;

class CloudError extends Error {
  constructor(readonly problem: Problem) {
    super(problem);
  }
}

export const isWrongCode = (error: unknown) =>
  error instanceof CloudError && error.problem === 'code';

/** What to tell the user after one of these functions fails. */
export const describeProblem = (error: unknown) =>
  PROBLEMS[error instanceof CloudError ? error.problem : 'failed'];

type Options = { method?: 'GET' | 'POST' | 'PUT'; body?: string; token?: string };

async function request<T>(path: string, { method = 'GET', body, token }: Options): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${SERVER_URL}/api/${path}`, {
      method,
      headers: {
        ...(token !== undefined && { authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'content-type': 'application/json' }),
      },
      body,
      signal: controller.signal,
    }).catch(() => {
      throw new CloudError('offline');
    });
    const answer = await response.json().catch(() => null);
    if (response.ok && answer !== null) return answer as T;
    const code = (answer as { error?: string } | null)?.error ?? '';
    throw new CloudError(code in PROBLEMS ? (code as Problem) : 'failed');
  } finally {
    clearTimeout(timer);
  }
}

async function forgetAccount() {
  cloud.update({ email: null, automatic: false, savedAt: null, sent: '' });
  await removeToken();
}

/** A request for your own data. */
async function requestMine<T>(path: string, options: Options = {}) {
  try {
    const token = await getToken();
    if (!token) throw new CloudError('signed-out');
    return await request<T>(path, { ...options, token });
  } catch (error) {
    if (error instanceof CloudError && error.problem === 'signed-out') await forgetAccount();
    throw error;
  }
}

export async function sendCode(email: string) {
  await request('auth/code', { method: 'POST', body: JSON.stringify({ email }) });
}

/** Signs in, or up if the email is new. */
export async function signIn(email: string, code: string) {
  const session = await request<{ token: string; email: string }>('auth/verify', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
  await saveToken(session.token);
  cloud.update({ email: session.email, automatic: false, savedAt: null, sent: '' });
}

/** The copies in the account stay there. */
export async function signOut() {
  const token = await getToken().catch(() => null);
  await forgetAccount();
  // Offline, the phone still forgets the account.
  if (token) await request('auth/sign-out', { method: 'POST', token }).catch(() => {});
}

export const listCloudCopies = async () =>
  (await requestMine<{ backups: CloudCopy[] }>('backups')).backups;

/** Short and quick to compare. It only has to notice changes, not keep anything safe. */
function identify(text: string) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
  return `${text.length}-${hash}`;
}

export async function backUpToCloud() {
  const { email } = cloud.get();
  const body = JSON.stringify(createBackup());
  await requestMine('backups', { method: 'PUT', body });
  // Signing out while it was sending must not turn backups back on.
  if (cloud.get().email !== email) return;
  cloud.update({ automatic: true, savedAt: Date.now(), sent: identify(body) });
}

/** Replaces everything in the app with that day's copy. */
export async function restoreFromCloud(day: string) {
  const backup = await requestMine<unknown>(`backups/${day}`);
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

/** Backs up this phone's data from now on, starting right away. */
export function startBackingUp() {
  cloud.update({ automatic: true });
  void backUpIfChanged();
}

/** Backs up by itself when you open or leave the app, and a while after you log something. */
export function useCloudBackup() {
  useEffect(() => {
    if (!hasServer) return;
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
