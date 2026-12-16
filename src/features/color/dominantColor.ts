import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { decode } from 'fast-png';
import { adjustHex, dominantHexFromPixels, relativeLuminance } from './colorUtils';

const CACHE_KEY = 'soundwave.dominantColors.v1';

let cache: Record<string, string> | null = null;
const inflight = new Map<string, Promise<string | null>>();

function simpleHash(value: string): string {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

async function getCache(): Promise<Record<string, string>> {
  if (cache) {
    return cache;
  }
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        cache = parsed as Record<string, string>;
        return cache;
      }
    }
  } catch (error) {
    console.warn('Не вдалося прочитати кеш кольорів', error);
  }
  cache = {};
  return cache;
}

async function setCacheValue(coverUrl: string, color: string): Promise<void> {
  const current = await getCache();
  const next = { ...current, [coverUrl]: color };
  cache = next;
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch (error) {
    console.warn('Не вдалося зберегти кеш кольорів', error);
  }
}

function normalizeForGradient(hex: string): string {
  const luminance = relativeLuminance(hex);
  if (luminance < 0.26) {
    return adjustHex(hex, 0.24);
  }
  if (luminance > 0.8) {
    return adjustHex(hex, -0.22);
  }
  return hex;
}

async function computeDominantColor(coverUrl: string): Promise<string | null> {
  const cached = (await getCache())[coverUrl];
  if (cached) {
    return cached;
  }

  const coversDir = new Directory(Paths.cache, 'soundwave-covers');
  if (!coversDir.exists) {
    coversDir.create({ intermediates: true, idempotent: true });
  }
  const coverFile = new File(coversDir, `cover-${simpleHash(coverUrl)}.jpg`);
  if (!coverFile.exists) {
    await File.downloadFileAsync(coverUrl, coverFile, { idempotent: true });
  }

  const context = ImageManipulator.manipulate(coverFile.uri, { maxWidth: 96, maxHeight: 96 });
  context.resize({ width: 24, height: 24 });
  const imageRef = await context.renderAsync();
  const result = await imageRef.saveAsync({ format: SaveFormat.PNG });
  const pngBytes = await new File(result.uri).bytes();
  const decoded = decode(pngBytes);
  const rawHex = dominantHexFromPixels(decoded.data, decoded.channels);
  const color = normalizeForGradient(rawHex);
  await setCacheValue(coverUrl, color);
  return color;
}

export function extractDominantColor(coverUrl: string): Promise<string | null> {
  if (!coverUrl) {
    return Promise.resolve(null);
  }
  const existing = inflight.get(coverUrl);
  if (existing) {
    return existing;
  }
  const task = computeDominantColor(coverUrl)
    .catch((error: unknown) => {
      console.warn('Не вдалося визначити домінантний колір', error);
      return null;
    })
    .finally(() => {
      inflight.delete(coverUrl);
    });
  inflight.set(coverUrl, task);
  return task;
}
