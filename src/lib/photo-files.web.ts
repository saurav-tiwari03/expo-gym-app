/** Browsers have no folder to keep photos in, so they last until the page is reloaded. */
let files: { name: string; uri: string }[] = [];

export const listPhotoFiles = () => files;

export function savePhotoFile(name: string, uri: string) {
  files = [...files, { name, uri }];
}

export function deletePhotoFile(name: string) {
  files = files.filter((file) => file.name !== name);
}

export function deleteAllPhotoFiles() {
  files = [];
}
