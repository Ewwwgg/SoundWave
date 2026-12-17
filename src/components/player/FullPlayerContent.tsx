import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DownloadButton } from '@/components/player/DownloadButton';
import { FavoriteButton } from '@/components/player/FavoriteButton';
import { KaraokeLyrics } from '@/components/player/KaraokeLyrics';
import { ProgressSlider } from '@/components/player/ProgressSlider';
import {
  FULL_PLAYER_HEADER_HEIGHT,
  getFullPlayerContentTop,
} from '@/features/player/fullPlayerLayout';
import { usePlayer } from '@/features/player/PlayerContext';
import { computeCollapsedTop, usePlayerUI } from '@/features/player/PlayerUIContext';
import { SEEK_STEP_SECONDS } from '@/features/player/playbackMath';
import { getEpisodeExtras } from '@/data/episodeExtras';

function seekTick(): void {
  void Haptics.selectionAsync().catch(() => undefined);
}

export function FullPlayerContent({ onCollapse }: { onCollapse: () => void }) {
  const {
    current,
    queue,
    isPlaying,
    isBuffering,
    isLoaded,
    currentTime,
    duration,
    error,
    canGoNext,
    next,
    previous,
    seekTo,
    seekBy,
    togglePlayback,
    playTrack,
    removeFromQueue,
  } = usePlayer();
  const { sheetProgress, contentScrollY, isExpanded } = usePlayerUI();
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const collapsedTop = computeCollapsedTop(windowHeight, insets.bottom);
  const contentTop = getFullPlayerContentTop(insets.top);
  const startProgress = useSharedValue(0);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [headerHeight, setHeaderHeight] = useState(insets.top + FULL_PLAYER_HEADER_HEIGHT);

  const extras = current ? getEpisodeExtras(current.title) : undefined;
  const [karaokeOpen, setKaraokeOpen] = useState(false);
  const currentEpisodeId = current?.episodeId;

  useEffect(() => {
    setKaraokeOpen(false);
  }, [currentEpisodeId]);

  const handleHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    setHeaderHeight(event.nativeEvent.layout.height);
  }, []);

  const resetScroll = useCallback(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    contentScrollY.value = 0;
  }, [contentScrollY]);

  const handleCollapse = useCallback(() => {
    resetScroll();
    onCollapse();
  }, [onCollapse, resetScroll]);

  useEffect(() => {
    if (!isExpanded) {
      resetScroll();
    }
  }, [isExpanded, resetScroll]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      contentScrollY.value = event.contentOffset.y;
    },
  });

  const downPan = useMemo(
    () =>
      Gesture.Pan()
        .onBegin(() => {
          startProgress.value = sheetProgress.value;
        })
        .onUpdate((event) => {
          const nextProgress = startProgress.value - event.translationY / collapsedTop;
          sheetProgress.value = Math.min(1, Math.max(0, nextProgress));
        })
        .onEnd((event) => {
          const shouldCollapse = event.velocityY > 700 || sheetProgress.value < 0.65;
          if (shouldCollapse) {
            runOnJS(handleCollapse)();
          } else {
            sheetProgress.value = withSpring(1, { damping: 22, stiffness: 170 });
          }
        }),
    [collapsedTop, handleCollapse, sheetProgress, startProgress],
  );

  const handleToggle = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    togglePlayback();
  }, [togglePlayback]);

  const handlePrevious = useCallback(() => {
    seekTick();
    previous();
  }, [previous]);

  const handleNext = useCallback(() => {
    seekTick();
    next();
  }, [next]);

  const handleSeekBack = useCallback(() => {
    seekTick();
    seekBy(-SEEK_STEP_SECONDS);
  }, [seekBy]);

  const handleSeekForward = useCallback(() => {
    seekTick();
    seekBy(SEEK_STEP_SECONDS);
  }, [seekBy]);

  const handleRetry = useCallback(() => {
    if (current) {
      playTrack(current);
    }
  }, [current, playTrack]);

  const progressBarStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
  }));

  if (!current) {
    return null;
  }

  const showSpinner = isBuffering || !isLoaded;

  return (
    <View className="flex-1">
      <GestureDetector gesture={downPan}>
        <View
          className="px-5 pb-2"
          style={{ paddingTop: insets.top }}
          onLayout={handleHeaderLayout}
        >
          <View className="mb-3 h-1.5 w-12 self-center rounded-full bg-white/25" />
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={handleCollapse}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Згорнути плеєр"
              className="h-10 w-10 items-center justify-center rounded-full bg-white/10 active:opacity-70"
            >
              <Ionicons name="chevron-down" size={22} color="#F5F3FF" />
            </Pressable>
            <Text className="text-xs font-semibold uppercase tracking-widest text-white/70">
              Зараз грає
            </Text>
            <View className="h-10 w-10" />
          </View>
        </View>
      </GestureDetector>

      <Animated.ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: Math.max(0, contentTop - headerHeight),
          paddingBottom: insets.bottom + 32,
        }}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[progressBarStyle, { paddingHorizontal: 20 }]}>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text numberOfLines={2} className="text-xl font-bold text-white">
                {current.title}
              </Text>
              <Text numberOfLines={1} className="mt-1 text-sm text-white/70">
                {current.showTitle} · {current.author}
              </Text>
            </View>
            <FavoriteButton episodeId={current.episodeId} size={26} tone="onDark" />
            <View className="ml-2">
              <DownloadButton track={current} />
            </View>
          </View>

          {!isLoaded ? (
            <View className="mt-3 flex-row items-center">
              <ActivityIndicator size="small" color="#C4B5FD" />
              <Text className="ml-2 text-xs text-white/70">Завантаження аудіо…</Text>
            </View>
          ) : null}

          {isBuffering && isPlaying ? (
            <View className="mt-3 flex-row items-center">
              <ActivityIndicator size="small" color="#C4B5FD" />
              <Text className="ml-2 text-xs text-white/70">Буферизація…</Text>
            </View>
          ) : null}

          {error ? (
            <View className="mt-3 flex-row items-center justify-between rounded-2xl border border-danger/40 bg-danger/10 px-3 py-2">
              <Text className="mr-2 flex-1 text-xs text-danger">Помилка відтворення: {error}</Text>
              <Pressable
                onPress={handleRetry}
                className="rounded-xl bg-danger/20 px-3 py-1.5 active:opacity-70"
              >
                <Text className="text-xs font-semibold text-white">Повторити</Text>
              </Pressable>
            </View>
          ) : null}

          <View className="mt-5">
            <ProgressSlider currentTime={currentTime} duration={duration} onSeek={seekTo} />
          </View>

          <View className="mt-5 flex-row items-center justify-between">
            <Pressable
              onPress={handlePrevious}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Попередній випуск"
              className="h-12 w-12 items-center justify-center rounded-full active:opacity-70"
            >
              <Ionicons name="play-skip-back" size={26} color="#F5F3FF" />
            </Pressable>
            <Pressable
              onPress={handleSeekBack}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Перемотати на 15 секунд назад"
              className="h-12 w-12 items-center justify-center rounded-full active:opacity-70"
            >
              <MaterialCommunityIcons name="rewind-15" size={34} color="#F5F3FF" />
            </Pressable>
            <Pressable
              onPress={handleToggle}
              accessibilityRole="button"
              accessibilityLabel={isPlaying ? 'Пауза' : 'Відтворити'}
              className="h-[72px] w-[72px] items-center justify-center rounded-full active:opacity-80"
              style={{ backgroundColor: '#F5F3FF' }}
            >
              {showSpinner ? (
                <ActivityIndicator color="#0B0B12" />
              ) : (
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={34}
                  color="#0B0B12"
                  style={isPlaying ? undefined : { marginLeft: 4 }}
                />
              )}
            </Pressable>
            <Pressable
              onPress={handleSeekForward}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Перемотати на 15 секунд вперед"
              className="h-12 w-12 items-center justify-center rounded-full active:opacity-70"
            >
              <MaterialCommunityIcons name="fast-forward-15" size={34} color="#F5F3FF" />
            </Pressable>
            <Pressable
              onPress={handleNext}
              disabled={!canGoNext}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Наступний випуск"
              className={`h-12 w-12 items-center justify-center rounded-full ${
                canGoNext ? 'active:opacity-70' : 'opacity-30'
              }`}
            >
              <Ionicons name="play-skip-forward" size={26} color="#F5F3FF" />
            </Pressable>
          </View>

          {extras?.karaoke?.length ? (
            <View className="mt-7">
              <Pressable
                onPress={() => setKaraokeOpen((open) => !open)}
                accessibilityRole="button"
                accessibilityLabel={karaokeOpen ? 'Згорнути караоке' : 'Відкрити караоке'}
                className="flex-row items-center justify-between rounded-2xl bg-white/10 px-4 py-3 active:opacity-80"
              >
                <View className="flex-row items-center">
                  <Ionicons name="mic-outline" size={18} color="#C4B5FD" />
                  <Text className="ml-2 text-sm font-semibold text-white">Караоке-тези</Text>
                </View>
                <Ionicons
                  name={karaokeOpen ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#C4B5FD"
                />
              </Pressable>
              {karaokeOpen ? (
                <KaraokeLyrics
                  lines={extras.karaoke}
                  currentTime={currentTime}
                  onSeek={seekTo}
                />
              ) : null}
            </View>
          ) : null}

          <View className="mt-8">
            <Text className="mb-3 text-sm font-semibold text-white/80">
              Черга{queue.length > 0 ? ` · ${queue.length}` : ''}
            </Text>
            {queue.length > 0 ? (
              <View className="gap-2">
                {queue.map((track, index) => (
                  <View
                    key={track.episodeId}
                    className="flex-row items-center rounded-2xl bg-white/10 px-3 py-2"
                  >
                    <Text className="mr-2 w-5 text-xs text-white/60">{index + 1}</Text>
                    <Image
                      source={{ uri: track.coverUrl }}
                      style={{ width: 38, height: 38, borderRadius: 10 }}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />
                    <View className="ml-3 flex-1">
                      <Text numberOfLines={1} className="text-sm font-medium text-white">
                        {track.title}
                      </Text>
                      <Text numberOfLines={1} className="text-xs text-white/60">
                        {track.showTitle}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => removeFromQueue(track.episodeId)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Прибрати ${track.title} з черги`}
                      className="p-1 active:opacity-70"
                    >
                      <Ionicons name="close" size={20} color="#C4B5FD" />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <View className="rounded-2xl border border-dashed border-white/20 px-4 py-4">
                <Text className="text-xs leading-5 text-white/60">
                  Черга порожня. Свайпніть випуск праворуч у списку, щоб додати його наступним.
                </Text>
              </View>
            )}
          </View>
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
}


