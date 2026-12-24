import * as SecureStore from 'expo-secure-store';

const KEY = 'gym-tracker.session';

/** What proves to the server that you signed in. Kept in the iPhone's keychain, never in backups. */
export const getToken = () => SecureStore.getItemAsync(KEY);
export const saveToken = (token: string) => SecureStore.setItemAsync(KEY, token);
export const removeToken = () => SecureStore.deleteItemAsync(KEY);
