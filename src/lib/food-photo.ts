import { getPhoto, type PhotoSource } from '@/lib/get-photo';

/** Big enough to recognise food, small enough to send quickly on mobile data. */
const MAX_SIDE = 1024;

/** The photo as base64 JPEG. It only stays in memory and is never saved. */
export function getFoodPhoto(from: PhotoSource) {
  return getPhoto(from, { maxSide: MAX_SIDE, base64: true }, ({ base64 }) => {
    if (!base64) throw new Error('The photo could not be read');
    return base64;
  });
}
