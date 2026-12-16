import { Ionicons } from '@expo/vector-icons';
import { api } from '@convex/_generated/api';
import { useQuery } from 'convex/react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { EpisodeRow } from '@/components/player/EpisodeRow';
import { ShowCard } from '@/components/ShowCard';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, LoadingState } from '@/components/ui/StateViews';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { CATEGORIES, type Category } from '@/lib/categories';
import { computeGridItemWidth } from '@/lib/grid';
import { toPlayerTrack } from '@/lib/playerTrack';
import { useTheme } from '@/theme/ThemeProvider';

const SEARCH_HORIZONTAL_PADDING = 20;
const SHOW_GRID_COLUMNS = 2;
const SHOW_GRID_GAP = 16;

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const showCardWidth = computeGridItemWidth(
    windowWidth - SEARCH_HORIZONTAL_PADDING * 2,
    SHOW_GRID_COLUMNS,
    SHOW_GRID_GAP,
  );
  const params = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const debouncedQuery = useDebouncedValue(query, 300);
  const trimmedQuery = debouncedQuery.trim();

  useEffect(() => {
    const incoming = params.category;
    if (typeof incoming === 'string' && (CATEGORIES as readonly string[]).includes(incoming)) {
      setCategory(incoming as Category);
    }
  }, [params.category]);

  const allShows = useQuery(api.shows.list);
  const searchResults = useQuery(
    api.shows.search,
    trimmedQuery.length > 0 ? { query: trimmedQuery } : 'skip',
  );

  const isLoading =
    allShows === undefined || (trimmedQuery.length > 0 && searchResults === undefined);

  const shows = useMemo(() => {
    const source = trimmedQuery.length > 0 ? searchResults?.shows ?? [] : allShows ?? [];
    return source.filter((show) => !category || show.category === category);
  }, [trimmedQuery, searchResults, allShows, category]);

  const episodes = useMemo(() => {
    if (trimmedQuery.length === 0) {
      return [];
    }
    return (searchResults?.episodes ?? []).filter(
      (item) => !category || item.show.category === category,
    );
  }, [trimmedQuery, searchResults, category]);

  const openShow = useCallback(
    (showId: string) => {
      router.push({ pathname: '/show/[id]', params: { id: showId } });
    },
    [router],
  );

  const hasQuery = trimmedQuery.length > 0;
  const isEmptyResult = !isLoading && hasQuery && shows.length === 0 && episodes.length === 0;

  return (
    <Screen>
      <View className="px-5 pt-3">
        <Text className="text-3xl font-bold text-ink">Пошук</Text>
        <Text className="mt-1 text-sm text-muted">
          Знайдіть подкаст за назвою, автором або жанром
        </Text>

        <View className="mt-4 flex-row items-center rounded-2xl border border-line bg-surface px-4">
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Наприклад: TypeScript, космос, бізнес"
            placeholderTextColor={colors.muted}
            style={{
              flex: 1,
              paddingVertical: 12,
              paddingHorizontal: 10,
              color: colors.ink,
              fontSize: 15,
            }}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            maxLength={80}
            accessibilityLabel="Рядок пошуку"
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Очистити пошук"
              className="active:opacity-70"
            >
              <Ionicons name="close-circle" size={20} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {query.trim().length === 1 ? (
          <Text className="mt-2 text-xs text-muted">
            Введіть ще хоча б один символ для точнішого результату.
          </Text>
        ) : null}
      </View>

      <ScrollView
        className="mt-4 flex-1"
        contentContainerStyle={{ paddingBottom: 180 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          <Pressable
            onPress={() => setCategory(null)}
            className={`rounded-full px-4 py-2 active:opacity-80 ${
              category === null ? 'bg-accent' : 'border border-line bg-surface'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${category === null ? 'text-white' : 'text-muted'}`}
            >
              Усі
            </Text>
          </Pressable>
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(active ? null : item)}
                className={`rounded-full px-4 py-2 active:opacity-80 ${
                  active ? 'bg-accent' : 'border border-line bg-surface'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${active ? 'text-white' : 'text-muted'}`}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {isLoading ? (
          <LoadingState label="Шукаємо…" />
        ) : isEmptyResult ? (
          <View className="mt-6 px-5">
            <EmptyState
              icon="search-outline"
              title="Нічого не знайдено"
              message="Спробуйте іншу назву, автора або виберіть іншу категорію."
            />
          </View>
        ) : (
          <View className="mt-5" style={{ paddingHorizontal: SEARCH_HORIZONTAL_PADDING }}>
            {shows.length > 0 ? (
              <View className="mb-6">
                <Text className="mb-3 text-lg font-bold text-ink">
                  {hasQuery ? 'Подкасти' : category ? `Подкасти · ${category}` : 'Усі подкасти'}
                </Text>
                <View className="flex-row flex-wrap" style={{ gap: SHOW_GRID_GAP }}>
                  {shows.map((show) => (
                    <ShowCard
                      key={show._id}
                      show={show}
                      width={showCardWidth}
                      onPress={() => openShow(show._id)}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {episodes.length > 0 ? (
              <View>
                <Text className="mb-3 text-lg font-bold text-ink">Випуски</Text>
                <View className="gap-3">
                  {episodes.map((item, index) => (
                    <EpisodeRow
                      key={item.episode._id}
                      episode={item.episode}
                      show={item.show}
                      upcoming={episodes
                        .slice(index + 1)
                        .map((next) => toPlayerTrack(next.episode, next.show))}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

