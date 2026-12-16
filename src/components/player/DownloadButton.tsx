import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useToast } from '@/components/ToastProvider';
import {
  deleteDownload,
  downloadEpisode,
} from '@/features/downloads/downloadsStore';
import { useDownloads } from '@/features/downloads/useDownloads';
import type { PlayerTrack } from '@/features/player/types';

export function DownloadButton({ track }: { track: PlayerTrack }) {
  const { records, progress } = useDownloads();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const downloaded = records.some((record) => record.track.episodeId === track.episodeId);
  const fraction = progress[track.episodeId];

  const handlePress = useCallback(() => {
    if (busy) {
      return;
    }
    if (downloaded) {
      deleteDownload(track.episodeId);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      showToast('Завантаження видалено');
      return;
    }
    setBusy(true);
    void downloadEpisode(track)
      .then(() => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => undefined,
        );
        showToast('Збережено для офлайн-прослуховування');
      })
      .catch((error: unknown) => {
        console.warn('Помилка завантаження', error);
        showToast('Не вдалося завантажити випуск');
      })
      .finally(() => {
        setBusy(false);
      });
  }, [busy, downloaded, track, showToast]);

  const label = downloaded
    ? 'Видалити завантаження'
    : busy
      ? 'Завантаження випуску'
      : 'Завантажити для офлайну';

  return (
    <Pressable
      onPress={handlePress}
      disabled={busy}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="flex-row items-center rounded-full bg-white/10 px-3 py-2 active:opacity-70"
    >
      {busy && fraction === undefined ? (
        <ActivityIndicator size="small" color="#C4B5FD" />
      ) : (
        <Ionicons
          name={downloaded ? 'cloud-done' : busy ? 'cloud-download' : 'cloud-download-outline'}
          size={20}
          color={downloaded ? '#34D399' : '#C4B5FD'}
        />
      )}
      {busy && fraction !== undefined ? (
        <Text className="ml-1.5 text-xs font-semibold text-white">
          {Math.round(fraction * 100)}%
        </Text>
      ) : downloaded ? (
        <Text className="ml-1.5 text-xs font-semibold text-[#34D399]">Офлайн</Text>
      ) : null}
    </Pressable>
  );
}
