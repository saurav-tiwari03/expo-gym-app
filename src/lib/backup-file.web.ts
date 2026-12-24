import * as DocumentPicker from 'expo-document-picker';

export async function shareBackup(name: string, contents: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

export async function pickBackup() {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
  return result.canceled ? null : ((await result.assets[0].file?.text()) ?? null);
}
