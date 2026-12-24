import { Directory, File, Paths } from 'expo-file-system';

const folder = new Directory(Paths.document, 'progress-photos');

/** The saved photos' names and where each one is now. */
export function listPhotoFiles() {
  if (!folder.exists) return [];
  return folder
    .list()
    .filter((item) => item instanceof File)
    .map(({ name, uri }) => ({ name, uri }));
}

export function savePhotoFile(name: string, from: string) {
  if (!folder.exists) folder.create({ intermediates: true });
  new File(from).copySync(new File(folder, name));
}

export function deletePhotoFile(name: string) {
  const file = new File(folder, name);
  if (file.exists) file.delete();
}

export function deleteAllPhotoFiles() {
  if (folder.exists) folder.delete();
}
