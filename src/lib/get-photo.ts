import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { deleteTemporary } from '@/lib/delete-temporary';

export type PhotoSource = 'camera' | 'library';
export type Photo = { uri: string; base64?: string };

export const CAMERA_DENIED = 'denied';

/**
 * Takes or picks a photo, shrinks it and hands it to `handle`. Returns what `handle` returns, null when
 * you cancel, or CAMERA_DENIED. The copies the phone makes along the way are deleted afterwards.
 */
export async function getPhoto<T>(
  from: PhotoSource,
  { maxSide, base64 = false }: { maxSide: number; base64?: boolean },
  handle: (photo: Photo) => T
): Promise<T | null | typeof CAMERA_DENIED> {
  if (from === 'camera') {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) return CAMERA_DENIED;
  }
  const options = { mediaTypes: ['images'], quality: 0.8 } satisfies ImagePicker.ImagePickerOptions;
  const result =
    from === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.assets?.[0];
  if (!asset) return null;

  const temporary = [asset.uri];
  try {
    const context = ImageManipulator.manipulate(asset.uri);
    if (Math.max(asset.width, asset.height) > maxSide) {
      context.resize(asset.width > asset.height ? { width: maxSide } : { height: maxSide });
    }
    // Saving again also leaves out the photo's location and other hidden details.
    const image = await context.renderAsync();
    const saved = await image.saveAsync({ base64, compress: 0.7, format: SaveFormat.JPEG });
    temporary.push(saved.uri);
    return handle(saved);
  } finally {
    temporary.forEach(deleteTemporary);
  }
}
