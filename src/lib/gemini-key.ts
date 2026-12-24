import * as SecureStore from 'expo-secure-store';

const KEY = 'gym-tracker.gemini-key';

/** The key is kept in the iPhone's keychain, so backups of the app's data never include it. */
export const getGeminiKey = () => SecureStore.getItemAsync(KEY);
export const saveGeminiKey = (key: string) => SecureStore.setItemAsync(KEY, key);
export const removeGeminiKey = () => SecureStore.deleteItemAsync(KEY);
