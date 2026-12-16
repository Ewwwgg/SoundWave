import { Ionicons } from '@expo/vector-icons';
import { useAuthActions } from '@convex-dev/auth/react';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { EpisodeRow } from '@/components/player/EpisodeRow';
import { useToast } from '@/components/ToastProvider';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, LoadingState } from '@/components/ui/StateViews';
import { useCurrentUser } from '@/features/auth/useCurrentUser';
import { deleteDownload } from '@/features/downloads/downloadsStore';
import { useDownloads } from '@/features/downloads/useDownloads';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useHistory } from '@/features/history/useHistory';
import { formatBytes, formatRelativeTime } from '@/lib/format';
import { toPlayerTrack, type EpisodeLike, type ShowLike } from '@/lib/playerTrack';
import type { IconName } from '@/lib/categories';
import { useTheme } from '@/theme/ThemeProvider';
import type { ThemePreference } from '@/theme/themes';

type LibrarySection = 'favorites' | 'downloads' | 'history';

const SECTION_META: { key: LibrarySection; label: string; icon: IconName }[] = [
  { key: 'favorites', label: 'Улюблені', icon: 'heart-outline' },
  { key: 'downloads', label: 'Завантажені', icon: 'cloud-download-outline' },
  { key: 'history', label: 'Історія', icon: 'time-outline' },
];

const THEME_OPTIONS: { key: ThemePreference; label: string; icon: IconName }[] = [
  { key: 'system', label: 'Системна', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Світла', icon: 'sunny-outline' },
  { key: 'dark', label: 'Темна', icon: 'moon-outline' },
];

export default function LibraryScreen() {
  const [section, setSection] = useState<LibrarySection>('favorites');
  const [signingOut, setSigningOut] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();
  const { colors, preference, setPreference } = useTheme();
  const { signOut } = useAuthActions();
  const { user, isAuthenticated, isLoading: authLoading } = useCurrentUser();
  const { items: favorites, isLoading: favoritesQueryLoading } = useFavorites(isAuthenticated);
  const { entries: historyEntries, isLoading: historyLoading } = useHistory();
  const { records: downloads, isLoading: downloadsLoading } = useDownloads();
  const favoritesLoading = authLoading || favoritesQueryLoading;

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

  const handleSignOut = useCallback(() => {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    void signOut()
      .then(() => {
        showToast('Ви вийшли з акаунта');
      })
      .catch((error: unknown) => {
        console.warn('Не вдалося вийти з акаунта', error);
        showToast('Не вдалося вийти з акаунта');
      })
      .finally(() => {
        setSigningOut(false);
      });
  }, [signOut, signingOut, showToast]);

  const handlePreference = useCallback(
    (next: ThemePreference) => {
      setPreference(next);
      void Haptics.selectionAsync().catch(() => undefined);
    },
    [setPreference],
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
      <ScrollView
        contentContainerStyle={{ paddingBottom: 200 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-3">
          <Text className="text-3xl font-bold text-ink">Бібліотека</Text>
          <Text className="mt-1 text-sm text-muted">
            Улюблені, завантажені випуски та історія прослуховування
          </Text>

          <View className="mt-4 rounded-3xl border border-line bg-surface p-4">
            <Text className="text-sm font-semibold text-ink">Тема</Text>
            <Text className="mt-1 text-xs text-muted">
              Оформлення застосунку: системна, світла або темна.
            </Text>
            <View className="mt-3 flex-row rounded-2xl bg-elevated p-1">
              {THEME_OPTIONS.map((option) => {
                const active = preference === option.key;
                return (
                  <Pressable
                    key={option.key}
                    onPress={() => handlePreference(option.key)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`Тема: ${option.label}`}
                    className={`flex-1 items-center justify-center rounded-xl py-2 active:opacity-80 ${
                      active ? 'bg-accent' : ''
                    }`}
                  >
                    <Ionicons
                      name={option.icon}
                      size={16}
                      color={active ? '#FFFFFF' : colors.muted}
                    />
                    <Text
                      className={`mt-1 text-[10px] font-semibold ${
                        active ? 'text-white' : 'text-muted'
                      }`}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="mt-3 rounded-3xl border border-line bg-surface p-4">
            {authLoading ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color={colors.accent} />
                <Text className="ml-2 text-sm text-muted">Перевіряємо акаунт…</Text>
              </View>
            ) : user ? (
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <View className="flex-row items-center">
                    <Ionicons name="person-circle-outline" size={20} color={colors.accentSoft} />
                    <Text className="ml-1.5 text-sm font-semibold text-ink">Ваш акаунт</Text>
                  </View>
                  <Text numberOfLines={1} className="mt-1 text-sm text-ink">
                    {user.email ?? user.name ?? 'Акаунт SoundWave'}
                  </Text>
                  <Text className="mt-0.5 text-xs text-muted">
                    Улюблені синхронізуються через Convex Auth
                  </Text>
                </View>
                <Pressable
                  onPress={handleSignOut}
                  disabled={signingOut}
                  accessibilityRole="button"
                  accessibilityLabel="Вийти з акаунта"
                  className="rounded-xl bg-elevated px-4 py-2.5 active:opacity-80"
                >
                  {signingOut ? (
                    <ActivityIndicator size="small" color={colors.ink} />
                  ) : (
                    <Text className="text-sm font-semibold text-ink">Вийти</Text>
                  )}
                </Pressable>
              </View>
            ) : (
              <View>
                <View className="flex-row items-center">
                  <Ionicons name="person-circle-outline" size={20} color={colors.accentSoft} />
                  <Text className="ml-1.5 text-sm font-semibold text-ink">Акаунт</Text>
                </View>
                <Text className="mt-2 text-xs leading-5 text-muted">
                  Увійдіть або зареєструйтеся, щоб зберігати улюблені випуски на сервері.
                </Text>
                <Pressable
                  onPress={() => router.push('/auth')}
                  accessibilityRole="button"
                  accessibilityLabel="Увійти або зареєструватися"
                  className="mt-3 items-center rounded-2xl bg-accent py-3 active:opacity-80"
                >
                  <Text className="text-sm font-semibold text-white">
                    Увійти або зареєструватися
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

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
                  <Ionicons name={item.icon} size={16} color={active ? '#FFFFFF' : colors.muted} />
                  <Text
                    numberOfLines={1}
                    className={`ml-1 text-xs font-semibold ${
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

        <View className="mt-4 px-5">
          {isLoading ? (
            <LoadingState label="Завантажуємо бібліотеку…" />
          ) : section === 'favorites' ? (
            !isAuthenticated ? (
              <EmptyState
                icon="log-in-outline"
                title="Увійдіть, щоб бачити улюблені"
                message="Після входу випуски, додані в улюблене, з’являться тут і синхронізуватимуться між пристроями."
              />
            ) : favoriteRows.length === 0 ? (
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
                        <Ionicons name="trash-outline" size={20} color={colors.danger} />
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


