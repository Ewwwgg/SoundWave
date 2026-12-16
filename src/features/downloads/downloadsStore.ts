import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import type { PlayerTrack } from '@/features/player/types';
import { isPlayerTrack } from '@/lib/playerTrack';

export type DownloadRecord = {
  track: PlayerTrack;
  localUri: string;
  sizeBytes: number;
  downloadedAt: number;
};

const STORAGE_KEY = 'soundwave.downloads.v1';

let records: DownloadRecord[] = [];
let progressState: Record<string, number> = {};
let loaded = false;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeDownloads(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDownloadsSnapshot(): DownloadRecord[] {
  return records;
}

export function getDownloadProgressSnapshot(): Record<string, number> {
  return progressState;
}

function isDownloadRecord(value: unknown): value is DownloadRecord {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    isPlayerTrack(record.track) &&
    typeof record.localUri === 'string' &&
    typeof record.sizeBytes === 'number' &&
    typeof record.downloadedAt === 'number'
  );
}

function persist(): void {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records)).catch((error: unknown) => {
    console.warn('Не вдалося зберегти список завантажень', error);
  });
}

function ensureDirectory(): Directory {
  const directory = new Directory(Paths.document, 'soundwave-downloads');
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  return directory;
}

function episodeFileName(episodeId: string): string {
  return `${episodeId.replace(/[^a-zA-Z0-9_-]/g, '_')}.mp3`;
}

function setProgress(episodeId: string, value: number | null): void {
  if (value === null) {
    const next = { ...progressState };
    delete next[episodeId];
    progressState = next;
  } else {
    const rounded = Math.round(value * 100) / 100;
    if (progressState[episodeId] === rounded) {
      return;
    }
    progressState = { ...progressState, [episodeId]: rounded };
  }
  emit();
}

export async function loadDownloads(): Promise<void> {
  if (loaded) {
    return;
  }
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        records = parsed
          .filter(isDownloadRecord)
          .filter((record) => new File(record.localUri).exists);
      }
    }
  } catch (error) {
    console.warn('Не вдалося прочитати список завантажень', error);
  }
  emit();
}

export function getLocalDownloadUri(episodeId: string): string | null {
  const record = records.find((item) => item.track.episodeId === episodeId);
  if (!record) {
    return null;
  }
  return new File(record.localUri).exists ? record.localUri : null;
}

export async function downloadEpisode(track: PlayerTrack): Promise<DownloadRecord> {
  await loadDownloads();
  const existing = records.find((item) => item.track.episodeId === track.episodeId);
  if (existing && new File(existing.localUri).exists) {
    return existing;
  }

  const directory = ensureDirectory();
  const destination = new File(directory, episodeFileName(track.episodeId));
  setProgress(track.episodeId, 0);

  try {
    const downloaded = await File.downloadFileAsync(track.audioUrl, destination, {
      idempotent: true,
      onProgress: ({ bytesWritten, totalBytes }) => {
        if (totalBytes > 0) {
          setProgress(track.episodeId, Math.min(1, bytesWritten / totalBytes));
        }
      },
    });

    const record: DownloadRecord = {
      track,
      localUri: downloaded.uri,
      sizeBytes: downloaded.size,
      downloadedAt: Date.now(),
    };
    records = [record, ...records.filter((item) => item.track.episodeId !== track.episodeId)];
    persist();
    emit();
    return record;
  } finally {
    setProgress(track.episodeId, null);
  }
}

export function deleteDownload(episodeId: string): void {
  const record = records.find((item) => item.track.episodeId === episodeId);
  if (record) {
    try {
      const file = new File(record.localUri);
      if (file.exists) {
        file.delete();
      }
    } catch (error) {
      console.warn('Не вдалося видалити файл завантаження', error);
    }
  }
  records = records.filter((item) => item.track.episodeId !== episodeId);
  persist();
  emit();
}
