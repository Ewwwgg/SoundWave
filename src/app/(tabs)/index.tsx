import { api } from '@convex/_generated/api';
import { useConvexConnectionState, useQuery } from 'convex/react';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { CategoryCard } from '@/components/CategoryCard';
import { EpisodeRow } from '@/components/player/EpisodeRow';
import { ShowCard } from '@/components/ShowCard';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, LoadingState } from '@/components/ui/StateViews';
import { CATEGORIES } from '@/lib/categories';
import { toPlayerTrack, type ShowLike } from '@/lib/playerTrack';

function SectionTitle({ title }: { title: string }) {
  return <Text className="mb-3 text-lg font-bold text-ink">{title}</Text>;
}

export default function HomeScreen() {
  const router = useRouter();
  const data = useQuery(api.shows.home);
  const connection = useConvexConnectionState();

  const openShow = useCallback(
    (showId: string) => {
      router.push({ pathname: '/show/[id]', params: { id: showId } });
    },
    [router],
  );

  const openCategory = useCallback(
    (category: string) => {
      router.push({ pathname: '/search', params: { category } });
    },
    [router],
  );

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 180 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pb-4 pt-3">
          <Text className="text-3xl font-bold text-ink">SoundWave</Text>
          <Text className="mt-1 text-sm text-muted">
            Подкасти, аудіокниги та музичні мікси в одному місці
          </Text>
        </View>

        {!connection.isWebSocketConnected ? (
          <View className="mx-5 mb-4 rounded-2xl border border-line bg-surface px-4 py-2">
            <Text className="text-xs text-muted">
              Немає з’єднання з сервером. Показуємо останні завантажені дані.
            </Text>
          </View>
        ) : null}

        {data === undefined ? (
          <LoadingState label="Завантажуємо каталог…" />
        ) : data.shows.length === 0 ? (
          <View className="px-5">
            <EmptyState
              icon="albums-outline"
              title="Каталог порожній"
              message="Заповніть базу даних командою «npm run seed» у папці проєкту."
            />
          </View>
        ) : (
          <>
            <View className="mb-7">
              <View className="px-5">
                <SectionTitle title="Категорії" />
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
              >
                {CATEGORIES.map((category) => (
                  <CategoryCard
                    key={category}
                    category={category}
                    onPress={() => openCategory(category)}
                  />
                ))}
              </ScrollView>
            </View>

            <View className="mb-7">
              <View className="px-5">
                <SectionTitle title="Рекомендації" />
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              >
                {data.recommendedShows.map((show: ShowLike & { _id: string }) => (
                  <ShowCard key={show._id} show={show} onPress={() => openShow(show._id)} />
                ))}
              </ScrollView>
            </View>

            <View className="mb-7">
              <View className="px-5">
                <SectionTitle title="Трендові подкасти" />
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              >
                {data.trendingShows.map((show: ShowLike & { _id: string }) => (
                  <ShowCard key={show._id} show={show} onPress={() => openShow(show._id)} />
                ))}
              </ScrollView>
            </View>

            <View className="px-5">
              <SectionTitle title="Новинки" />
              <View className="gap-3">
                {data.latestEpisodes.map((item, index) => (
                  <EpisodeRow
                    key={item.episode._id}
                    episode={item.episode}
                    show={item.show}
                    upcoming={data.latestEpisodes
                      .slice(index + 1)
                      .map((next) => toPlayerTrack(next.episode, next.show))}
                  />
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
