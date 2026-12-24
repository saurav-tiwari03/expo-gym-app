import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

/** Opens the share sheet, so the file can go to Files, iCloud or a chat. */
export async function shareBackup(name: string, contents: string) {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(contents);
  await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}

/** The text of the file you pick, or null when you cancel. */
export async function pickBackup() {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
  return result.canceled ? null : new File(result.assets[0].uri).text();
}
