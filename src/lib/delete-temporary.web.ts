/** Browsers only keep picked photos in memory. */
export function deleteTemporary(uri: string) {
  if (uri.startsWith('blob:')) URL.revokeObjectURL(uri);
}
