import AsyncStorage from '@react-native-async-storage/async-storage';
import { isPlayerTrack } from '@/lib/playerTrack';
import type { PlayerTrack } from '../player/types';

export type HistoryEntry = {
  track: PlayerTrack;
  playedAt: number;
};

const STORAGE_KEY = 'soundwave.history.v1';
const HISTORY_LIMIT = 30;

let entries: HistoryEntry[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeHistory(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getHistorySnapshot(): HistoryEntry[] {
  return entries;
}

export function isHistoryLoaded(): boolean {
  return loaded;
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.playedAt === 'number' && isPlayerTrack(record.track);
}

export async function loadHistory(): Promise<void> {
  if (loaded) {
    return;
  }
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        entries = parsed.filter(isHistoryEntry);
      }
    }
  } catch (error) {
    console.warn('Не вдалося завантажити історію', error);
  }
  emit();
}

export async function addHistoryEntry(track: PlayerTrack): Promise<void> {
  await loadHistory();
  entries = [
    { track, playedAt: Date.now() },
    ...entries.filter((entry) => entry.track.episodeId !== track.episodeId),
  ].slice(0, HISTORY_LIMIT);
  emit();
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.warn('Не вдалося зберегти історію', error);
  }
}
