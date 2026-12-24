import '@/lib/install-storage';

import { useSyncExternalStore } from 'react';

const PREFIX = 'gym-tracker.';

type Store = { key: string; reset: () => void };
const stores: Store[] = [];

const saveListeners = new Set<() => void>();

/** Runs `listener` whenever something that belongs in a backup is saved. */
export function onDataSaved(listener: () => void) {
  saveListeners.add(listener);
  return () => {
    saveListeners.delete(listener);
  };
}

type Options = { /** False for things about this phone only. */ inBackup?: boolean };

/** One value saved on this device. `parse` returns undefined when saved data can't be used. */
function createStore<T>(
  name: string,
  initial: T,
  parse: (saved: unknown) => T | undefined,
  { inBackup = true }: Options = {}
) {
  const key = PREFIX + name;
  const listeners = new Set<() => void>();
  let cache: { value: T } | null = null;

  function load(): T {
    const raw = localStorage.getItem(key);
    if (!raw) return initial;
    try {
      const value = parse(JSON.parse(raw));
      if (value !== undefined) return value;
    } catch {
      // Handled below, together with data that parsed but has the wrong shape.
    }
    // Keep unreadable data instead of letting the next save overwrite it.
    localStorage.setItem(`${key}.unreadable-${Date.now()}`, raw);
    return initial;
  }

  function get() {
    cache ??= { value: load() };
    return cache.value;
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function set(value: T) {
    localStorage.setItem(key, JSON.stringify(value));
    cache = { value };
    notify();
    if (inBackup) saveListeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  if (inBackup) {
    stores.push({
      key,
      reset() {
        cache = null;
        notify();
      },
    });
  }
  return { get, set, useValue: () => useSyncExternalStore(subscribe, get, () => initial) };
}

/** A settings-like object. Fields missing from saved data get their initial value. */
export function createObject<T extends object>(name: string, initial: T, options?: Options) {
  const store = createStore<T>(
    name,
    initial,
    (saved) =>
      saved && typeof saved === 'object' && !Array.isArray(saved)
        ? { ...initial, ...saved }
        : undefined,
    options
  );
  return { ...store, update: (changes: Partial<T>) => store.set({ ...store.get(), ...changes }) };
}

/** A value that is null until something is saved. */
export function createOptional<T extends object>(name: string) {
  return createStore<T | null>(name, null, (saved) =>
    saved === null || typeof saved === 'object' ? (saved as T | null) : undefined
  );
}

export type Entry = {
  id: string;
  /** Milliseconds since the epoch. */
  loggedAt: number;
};

type NewEntry<T extends Entry> = Omit<T, keyof Entry> & { loggedAt?: number };

/** A list of dated entries, oldest first. */
export function createEntryList<T extends Entry>(name: string, isValid: (entry: T) => boolean) {
  const store = createStore<T[]>(name, [], (saved) => {
    const isEntry = (value: unknown): value is T => {
      const entry = value as T | null;
      return typeof entry?.id === 'string' && Number.isFinite(entry.loggedAt) && isValid(entry);
    };
    return Array.isArray(saved) && saved.every(isEntry) ? saved : undefined;
  });

  function add(...inputs: NewEntry<T>[]) {
    const added = inputs.map((input) => {
      const loggedAt = input.loggedAt ?? Date.now();
      const id = `${loggedAt}-${Math.random().toString(36).slice(2, 10)}`;
      return { ...input, id, loggedAt } as T;
    });
    store.set([...store.get(), ...added].sort((a, b) => a.loggedAt - b.loggedAt));
    return added;
  }

  return {
    get: store.get,
    useAll: store.useValue,
    add,
    update: (id: string, changes: Partial<Omit<T, keyof Entry>>) =>
      store.set(store.get().map((entry) => (entry.id === id ? { ...entry, ...changes } : entry))),
    /** Changes every entry with one save. */
    change: (update: (entry: T) => T) =>
      store.set(store.get().map(update).sort((a, b) => a.loggedAt - b.loggedAt)),
    remove: (shouldRemove: (entry: T) => boolean) =>
      store.set(store.get().filter((entry) => !shouldRemove(entry))),
  };
}

export type Backup = { app: 'gym-tracker'; version: 1; data: Record<string, string> };

export function createBackup(): Backup {
  const data: Backup['data'] = {};
  for (const { key } of stores) {
    const raw = localStorage.getItem(key);
    if (raw) data[key] = raw;
  }
  return { app: 'gym-tracker', version: 1, data };
}

export function isBackup(value: unknown): value is Backup {
  const backup = value as Backup | null;
  return (
    backup?.app === 'gym-tracker' &&
    typeof backup.data === 'object' &&
    backup.data !== null &&
    Object.values(backup.data).every((raw) => typeof raw === 'string')
  );
}

/** Replaces everything in the app with the backup. */
export function restoreBackup(backup: Backup) {
  for (const { key, reset } of stores) {
    const raw = backup.data[key];
    if (raw === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, raw);
    reset();
  }
}

export function clearAllData() {
  restoreBackup({ app: 'gym-tracker', version: 1, data: {} });
}
