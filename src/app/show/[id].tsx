import { Ionicons } from '@expo/vector-icons';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { useQuery } from 'convex/react';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { EpisodeRow } from '@/components/player/EpisodeRow';
import { EmptyState, LoadingState } from '@/components/ui/StateViews';
import { usePlayer } from '@/features/player/PlayerContext';
import { categoryMeta } from '@/lib/categories';
import { toPlayerTrack } from '@/lib/playerTrack';
import { useTheme } from '@/theme/ThemeProvider';

export default function ShowScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ id: string }>();
  const showId = typeof params.id === 'string' ? params.id : '';
  const data = useQuery(api.shows.get, showId ? { showId: showId as Id<'shows'> } : 'skip');
  const { playTrack } = usePlayer();

  const handlePlayAll = useCallback(() => {
    if (!data || data.episodes.length === 0) {
      return;
    }
    const [first, ...rest] = data.episodes;
    if (!first) {
      return;
    }
    playTrack(
      toPlayerTrack(first, data.show),
      rest.map((episode) => toPlayerTrack(episode, data.show)),
    );
  }, [data, playTrack]);

  return (
    <View className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between px-5 pb-2 pt-14">
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Назад"
          className="h-10 w-10 items-center justify-center rounded-full bg-surface active:opacity-70"
        >
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </Pressable>
        <Text className="text-base font-semibold text-ink">Подкаст</Text>
        <View className="h-10 w-10" />
      </View>

      {data === undefined ? (
        <LoadingState label="Завантажуємо подкаст…" />
      ) : data === null ? (
        <View className="px-5 pt-6">
          <EmptyState
            icon="alert-circle-outline"
            title="Подкаст не знайдено"
            message="Можливо, його видалили або посилання неправильне."
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="px-5 pt-2">
            <View className="flex-row">
              <Image
                source={{ uri: data.show.coverUrl }}
                style={{ width: 132, height: 132, borderRadius: 24, backgroundColor: colors.elevated }}
                contentFit="cover"
                transition={250}
                cachePolicy="memory-disk"
              />
              <View className="ml-4 flex-1 justify-center">
                <View
                  className="self-start rounded-full px-2.5 py-1"
                  style={{ backgroundColor: `${categoryMeta(data.show.category).color}33` }}
                >
                  <Text
                    className="text-[11px] font-semibold"
                    style={{ color: categoryMeta(data.show.category).color }}
                  >
                    {data.show.category}
                  </Text>
                </View>
                <Text className="mt-2 text-2xl font-bold text-ink">{data.show.title}</Text>
                <Text className="mt-1 text-sm text-muted">{data.show.author}</Text>
                <Text className="mt-1 text-xs text-muted">
                  {data.episodes.length} випусків
                </Text>
              </View>
            </View>

            <Text className="mt-4 text-sm leading-6 text-muted">{data.show.description}</Text>

            <Pressable
              onPress={handlePlayAll}
              disabled={data.episodes.length === 0}
              className={`mt-5 flex-row items-center justify-center rounded-2xl py-3.5 active:opacity-80 ${
                data.episodes.length === 0 ? 'bg-elevated opacity-50' : 'bg-accent'
              }`}
              accessibilityRole="button"
              accessibilityLabel="Слухати всі випуски"
            >
              <Ionicons name="play" size={20} color="#FFFFFF" />
              <Text className="ml-2 text-base font-semibold text-white">Слухати все</Text>
            </Pressable>
          </View>

          <View className="mt-6 px-5">
            <Text className="mb-3 text-lg font-bold text-ink">Усі випуски</Text>
            {data.episodes.length === 0 ? (
              <EmptyState
                icon="mic-outline"
                title="Випусків ще немає"
                message="Як тільки з’являться нові епізоди, вони будуть тут."
              />
            ) : (
              <View className="gap-3">
                {data.episodes.map((episode, index) => (
                  <EpisodeRow
                    key={episode._id}
                    episode={episode}
                    show={data.show}
                    upcoming={data.episodes
                      .slice(index + 1)
                      .map((next) => toPlayerTrack(next, data.show))}
                  />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
