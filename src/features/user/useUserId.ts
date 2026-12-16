import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'soundwave.userId.v1';

let cachedUserId: string | null = null;

export async function getOrCreateUserId(): Promise<string> {
  if (cachedUserId) {
    return cachedUserId;
  }
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored && stored.length > 0) {
      cachedUserId = stored;
      return stored;
    }
  } catch (error) {
    console.warn('Не вдалося прочитати userId зі сховища', error);
  }
  const created = Crypto.randomUUID();
  cachedUserId = created;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, created);
  } catch (error) {
    console.warn('Не вдалося зберегти userId', error);
  }
  return created;
}

export function useUserId(): string | null {
  const [userId, setUserId] = useState<string | null>(cachedUserId);

  useEffect(() => {
    let active = true;
    void getOrCreateUserId().then((id) => {
      if (active) {
        setUserId(id);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return userId;
}
