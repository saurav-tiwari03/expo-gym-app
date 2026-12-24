import { File } from 'expo-file-system';

/** Deletes a copy the phone made in the app's cache. Files anywhere else are left alone. */
export function deleteTemporary(uri: string) {
  try {
    // iOS and Android name the folder differently, and iOS has two spellings of its full path.
    if (!/\/caches?\//i.test(uri)) return;
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // iOS clears the cache by itself later.
  }
}
