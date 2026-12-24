import { useSyncExternalStore } from 'react';

import { deleteAllPhotoFiles, deletePhotoFile, listPhotoFiles, savePhotoFile } from '@/lib/photo-files';
import { getPhoto, type PhotoSource } from '@/lib/get-photo';
import { toDateParts, toDateString } from '@/lib/plan';

export const POSES = ['Front', 'Side', 'Back'] as const;
export type Pose = (typeof POSES)[number];

export type ProgressPhoto = { name: string; uri: string; pose: Pose; day: Date };

/** Sharp enough to compare full screen, at a few hundred KB each. */
const MAX_SIDE = 1600;

/** "2026-12-24_Front_1798070655456.jpg". The files are the list, so nothing else is saved. */
function parse({ name, uri }: { name: string; uri: string }): ProgressPhoto[] {
  const [date, poseName] = name.split('_');
  const pose = POSES.find((item) => item === poseName);
  if (!pose || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const { year, month, day } = toDateParts(date);
  return [{ name, uri, pose, day: new Date(year, month - 1, day) }];
}

let cache: ProgressPhoto[] | null = null;
const listeners = new Set<() => void>();

/** Oldest first. */
function getPhotos() {
  cache ??= listPhotoFiles()
    .flatMap(parse)
    .sort((a, b) => a.name.localeCompare(b.name));
  return cache;
}

function refresh() {
  cache = null;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useProgressPhotos = () => useSyncExternalStore(subscribe, getPhotos, getPhotos);

/** Replaces the photo of that pose on that day. */
export async function addProgressPhoto(from: PhotoSource, pose: Pose, day: Date) {
  const prefix = `${toDateString(day)}_${pose}_`;
  const result = await getPhoto(from, { maxSide: MAX_SIDE }, ({ uri }) => {
    const old = getPhotos().filter((photo) => photo.name.startsWith(prefix));
    savePhotoFile(`${prefix}${Date.now()}.jpg`, uri);
    old.forEach((photo) => deletePhotoFile(photo.name));
    return 'saved' as const;
  });
  refresh();
  return result;
}

export function deleteProgressPhoto({ name }: ProgressPhoto) {
  deletePhotoFile(name);
  refresh();
}

export function deleteAllProgressPhotos() {
  deleteAllPhotoFiles();
  refresh();
}
