import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullPlayerContent } from '@/components/player/FullPlayerContent';
import { GradientBackground } from '@/components/player/GradientBackground';
import { VinylArtwork } from '@/components/player/VinylArtwork';
import { getFallbackAccentForShow } from '@/data/episodeExtras';
import { useDominantColor } from '@/features/color/useDominantColor';
import {
  getArtworkScrollOpacity,
  getArtworkScrollProgress,
  getArtworkScrollScale,
  getArtworkScrollShift,
  getFullPlayerArtworkTop,
  PLAYER_ARTWORK_SIZE,
} from '@/features/player/fullPlayerLayout';
import { usePlayer } from '@/features/player/PlayerContext';
import {
  computeCollapsedTop,
  getMiniArtworkSlot,
  MINI_CARD_INSET,
  MINI_PLAYER_HEIGHT,
  MINI_TEXT_INSET,
} from '@/features/player/miniPlayerLayout';
import { usePlayerUI } from '@/features/player/PlayerUIContext';

const ARTWORK_SIZE = PLAYER_ARTWORK_SIZE;

// Обложка всегда рисуется в фрейме ARTWORK_SIZE×ARTWORK_SIZE и масштабируется
// вокруг своего центра. Поэтому координаты свёрнутого слота считаем от центра
// слота 44px, а не «на глаз» по отступам.
const miniArtworkSlot = getMiniArtworkSlot();
const COLLAPSED_ARTWORK_LEFT = miniArtworkSlot.centerX - ARTWORK_SIZE / 2;
const COLLAPSED_ARTWORK_TOP = miniArtworkSlot.centerY - ARTWORK_SIZE / 2;
const COLLAPSED_ARTWORK_SCALE = miniArtworkSlot.size / ARTWORK_SIZE;

const styles = StyleSheet.create({
  artwork: {
    position: 'absolute',
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
  },
});

export function PlayerSheet() {
  const { current, isPlaying, progress, togglePlayback } = usePlayer();
  const { sheetProgress, contentScrollY, isExpanded, expand, collapse } = usePlayerUI();
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const collapsedTop = computeCollapsedTop(windowHeight, insets.bottom);
  const startProgress = useSharedValue(0);
  const fallbackAccent = current ? getFallbackAccentForShow(current.showTitle) : '#5B5BEB';
  const dominantColor = useDominantColor(current?.coverUrl, fallbackAccent);

  const snapOpen = useCallback(() => {
    expand();
    void Haptics.selectionAsync().catch(() => undefined);
  }, [expand]);

  const snapClose = useCallback(() => {
    collapse();
    void Haptics.selectionAsync().catch(() => undefined);
  }, [collapse]);

  const miniPan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(8)
        .onBegin(() => {
          startProgress.value = sheetProgress.value;
        })
        .onUpdate((event) => {
          const next = startProgress.value - event.translationY / collapsedTop;
          sheetProgress.value = Math.min(1, Math.max(0, next));
        })
        .onEnd((event) => {
          const shouldExpand = event.velocityY < -650 || sheetProgress.value > 0.4;
          if (shouldExpand) {
            runOnJS(snapOpen)();
          } else {
            runOnJS(snapClose)();
          }
        }),
    [collapsedTop, sheetProgress, snapOpen, snapClose, startProgress],
  );

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          sheetProgress.value,
          [0, 1],
          [collapsedTop, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0, 0.2, 1], [0, 0.96, 1], Extrapolation.CLAMP),
    borderTopLeftRadius: interpolate(sheetProgress.value, [0, 1], [28, 0], Extrapolation.CLAMP),
    borderTopRightRadius: interpolate(sheetProgress.value, [0, 1], [28, 0], Extrapolation.CLAMP),
  }));

  const miniRowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0, 0.25], [1, 0], Extrapolation.CLAMP),
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0.3, 0.85], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(sheetProgress.value, [0.3, 1], [36, 0], Extrapolation.CLAMP) },
    ],
  }));

  const gradientStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0.3, 0.85], [0, 1], Extrapolation.CLAMP),
  }));

  const expandedArtworkLeft = (windowWidth - ARTWORK_SIZE) / 2;
  const expandedArtworkTop = getFullPlayerArtworkTop(insets.top);

  const artworkStyle = useAnimatedStyle(() => {
    // Прокрутка контента уводит винил «на задний план», как в YouTube Music:
    // контент едет поверх него, а сам он медленно поднимается, уменьшается и гаснет.
    const scrollProgress = getArtworkScrollProgress(contentScrollY.value);
    const sheetScale = interpolate(
      sheetProgress.value,
      [0, 1],
      [COLLAPSED_ARTWORK_SCALE, 1],
      Extrapolation.CLAMP,
    );
    return {
      left: interpolate(
        sheetProgress.value,
        [0, 1],
        [COLLAPSED_ARTWORK_LEFT, expandedArtworkLeft],
        Extrapolation.CLAMP,
      ),
      top: interpolate(
        sheetProgress.value,
        [0, 1],
        [COLLAPSED_ARTWORK_TOP, expandedArtworkTop],
        Extrapolation.CLAMP,
      ),
      opacity: getArtworkScrollOpacity(scrollProgress),
      transform: [
        { translateY: getArtworkScrollShift(scrollProgress) },
        { scale: sheetScale * getArtworkScrollScale(scrollProgress) },
      ],
    };
  });

  if (!current) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        { position: 'absolute', left: 0, right: 0, top: 0, height: windowHeight },
        sheetStyle,
      ]}
    >
      {isExpanded ? <StatusBar style="light" /> : null}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: '#0B0B12' }, backgroundStyle]}
      />

      <Animated.View
        pointerEvents={isExpanded ? 'none' : 'box-none'}
        style={[
          {
            position: 'absolute',
            left: MINI_CARD_INSET,
            right: MINI_CARD_INSET,
            top: 0,
            height: MINI_PLAYER_HEIGHT,
          },
          miniRowStyle,
        ]}
      >
        <GestureDetector gesture={miniPan}>
          <View
            className="h-full flex-row items-center rounded-3xl border border-line bg-surface pr-2"
            style={{ paddingLeft: MINI_TEXT_INSET }}
          >
            <Pressable
              onPress={snapOpen}
              className="flex-1 justify-center py-2 active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel="Розгорнути плеєр"
            >
              <Text numberOfLines={1} className="text-sm font-semibold text-ink">
                {current.title}
              </Text>
              <Text numberOfLines={1} className="text-xs text-muted">
                {current.showTitle}
              </Text>
            </Pressable>
            <Pressable
              onPress={togglePlayback}
              hitSlop={8}
              className="h-10 w-10 items-center justify-center rounded-full bg-accent active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel={isPlaying ? 'Пауза' : 'Відтворити'}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={20}
                color="#FFFFFF"
                style={isPlaying ? undefined : { marginLeft: 2 }}
              />
            </Pressable>
            <View className="absolute bottom-1 left-4 right-4 h-[2px] overflow-hidden rounded-full bg-line">
              <View
                style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
                className="h-full bg-accent"
              />
            </View>
          </View>
        </GestureDetector>
      </Animated.View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, gradientStyle]}>
        <GradientBackground color={dominantColor} />
      </Animated.View>

      <Animated.View pointerEvents="none" style={[styles.artwork, artworkStyle]}>
        <VinylArtwork
          coverUrl={current.coverUrl}
          size={ARTWORK_SIZE}
          isPlaying={isPlaying && isExpanded}
        />
      </Animated.View>

      <Animated.View
        style={[StyleSheet.absoluteFill, contentStyle]}
        pointerEvents={isExpanded ? 'auto' : 'none'}
      >
        <FullPlayerContent onCollapse={snapClose} />
      </Animated.View>
    </Animated.View>
  );
}

