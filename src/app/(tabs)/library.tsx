import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { EpisodeRow } from '@/components/player/EpisodeRow';
import { useToast } from '@/components/ToastProvider';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, LoadingState } from '@/components/ui/StateViews';
import { deleteDownload } from '@/features/downloads/downloadsStore';
import { useDownloads } from '@/features/downloads/useDownloads';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useHistory } from '@/features/history/useHistory';
import { useUserId } from '@/features/user/useUserId';
import { formatBytes, formatRelativeTime } from '@/lib/format';
import { toPlayerTrack, type EpisodeLike, type ShowLike } from '@/lib/playerTrack';
import type { IconName } from '@/lib/categories';

type LibrarySection = 'favorites' | 'downloads' | 'history';

const SECTION_META: { key: LibrarySection; label: string; icon: IconName }[] = [
  { key: 'favorites', label: 'Улюблені', icon: 'heart-outline' },
  { key: 'downloads', label: 'Завантажені', icon: 'cloud-download-outline' },
  { key: 'history', label: 'Історія', icon: 'time-outline' },
];

export default function LibraryScreen() {
  const [section, setSection] = useState<LibrarySection>('favorites');
  const { showToast } = useToast();
  const userId = useUserId();
  const { items: favorites, isLoading: favoritesLoading } = useFavorites(userId);
  const { entries: historyEntries, isLoading: historyLoading } = useHistory();
  const { records: downloads, isLoading: downloadsLoading } = useDownloads();

  const handleDeleteDownload = useCallback(
    (episodeId: string) => {
      deleteDownload(episodeId);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => undefined,
      );
      showToast('Завантаження видалено');
    },
    [showToast],
  );

  const favoriteRows = useMemo(
    () =>
      favorites.map((item, index) => ({
        episode: item.episode,
        show: item.show,
        upcoming: favorites
          .slice(index + 1)
          .map((next) => toPlayerTrack(next.episode, next.show)),
      })),
    [favorites],
  );

  const historyRows = useMemo(
    () =>
      historyEntries.map((entry) => {
        const track = entry.track;
        const episode: EpisodeLike = {
          _id: track.episodeId,
          showId: track.showId,
          title: track.title,
          audioUrl: track.audioUrl,
          durationSeconds: track.durationSeconds,
          publishedAt: entry.playedAt,
          description: track.description,
        };
        const show: ShowLike = {
          _id: track.showId,
          title: track.showTitle,
          author: track.author,
          coverUrl: track.coverUrl,
          description: '',
          category: '',
        };
        return {
          episode,
          show,
          subtitle: `${track.showTitle} · ${formatRelativeTime(entry.playedAt)}`,
          track,
        };
      }),
    [historyEntries],
  );

  const downloadRows = useMemo(
    () =>
      downloads.map((record) => {
        const track = record.track;
        const episode: EpisodeLike = {
          _id: track.episodeId,
          showId: track.showId,
          title: track.title,
          audioUrl: track.audioUrl,
          durationSeconds: track.durationSeconds,
          publishedAt: record.downloadedAt,
          description: track.description,
        };
        const show: ShowLike = {
          _id: track.showId,
          title: track.showTitle,
          author: track.author,
          coverUrl: track.coverUrl,
          description: '',
          category: '',
        };
        return {
          episode,
          show,
          subtitle: `${track.showTitle} · ${formatBytes(record.sizeBytes)} · офлайн`,
          track,
        };
      }),
    [downloads],
  );

  const isLoading =
    section === 'favorites'
      ? favoritesLoading
      : section === 'downloads'
        ? downloadsLoading
        : historyLoading;

  return (
    <Screen>
      <View className="px-5 pt-3">
        <Text className="text-3xl font-bold text-ink">Бібліотека</Text>
        <Text className="mt-1 text-sm text-muted">
          Улюблені, завантажені випуски та історія прослуховування
        </Text>

        <View className="mt-4 flex-row rounded-2xl border border-line bg-surface p-1">
          {SECTION_META.map((item) => {
            const active = section === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setSection(item.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                className={`flex-1 flex-row items-center justify-center rounded-xl py-2.5 active:opacity-80 ${
                  active ? 'bg-accent' : ''
                }`}
              >
                <Ionicons name={item.icon} size={17} color={active ? '#FFFFFF' : '#9AA0B4'} />
                <Text
                  className={`ml-1.5 text-sm font-semibold ${
                    active ? 'text-white' : 'text-muted'
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        className="mt-4 flex-1"
        contentContainerStyle={{ paddingBottom: 180 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5">
          {isLoading ? (
            <LoadingState label="Завантажуємо бібліотеку…" />
          ) : section === 'favorites' ? (
            favoriteRows.length === 0 ? (
              <EmptyState
                icon="heart-outline"
                title="Улюблених випусків ще немає"
                message="Натискайте на сердечко біля випуску, щоб зберегти його тут."
              />
            ) : (
              <View className="gap-3">
                {favoriteRows.map((row) => (
                  <EpisodeRow
                    key={row.episode._id}
                    episode={row.episode}
                    show={row.show}
                    upcoming={row.upcoming}
                  />
                ))}
              </View>
            )
          ) : section === 'downloads' ? (
            downloadRows.length === 0 ? (
              <EmptyState
                icon="cloud-download-outline"
                title="Завантажених випусків немає"
                message="Відкрийте плеєр випуску та натисніть «Завантажити для офлайну»."
              />
            ) : (
              <View className="gap-3">
                {downloadRows.map((row, index) => (
                  <EpisodeRow
                    key={row.episode._id}
                    episode={row.episode}
                    show={row.show}
                    subtitleOverride={row.subtitle}
                    upcoming={downloadRows.slice(index + 1).map((next) => next.track)}
                    trailing={
                      <Pressable
                        onPress={() => handleDeleteDownload(row.episode._id)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Видалити завантаження"
                        className="items-center justify-center p-1 active:opacity-70"
                      >
                        <Ionicons name="trash-outline" size={20} color="#F87171" />
                      </Pressable>
                    }
                  />
                ))}
              </View>
            )
          ) : historyRows.length === 0 ? (
            <EmptyState
              icon="time-outline"
              title="Історія порожня"
              message="Відтворені випуски автоматично з’являться в цьому списку."
            />
          ) : (
            <View className="gap-3">
              {historyRows.map((row, index) => (
                <EpisodeRow
                  key={row.episode._id}
                  episode={row.episode}
                  show={row.show}
                  subtitleOverride={row.subtitle}
                  upcoming={historyRows.slice(index + 1).map((next) => next.track)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
