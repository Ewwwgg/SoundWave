import * as SecureStore from 'expo-secure-store';

/**
 * Convex Auth TokenStorage для React Native: токены храним в Expo SecureStore
 * (Keychain на iOS). Так рекомендует официальная документация Convex Auth.
 */
export const secureTokenStorage = {
  getItem: async (key: string): Promise<string | null> => SecureStore.getItemAsync(key),
  setItem: async (key: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await SecureStore.deleteItemAsync(key);
  },
};
