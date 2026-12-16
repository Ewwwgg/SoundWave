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
import { VinylArtwork } from '@/components/player/VinylArtwork';
import { usePlayer } from '@/features/player/PlayerContext';
import {
  computeCollapsedTop,
  MINI_PLAYER_HEIGHT,
  usePlayerUI,
} from '@/features/player/PlayerUIContext';

const ARTWORK_SIZE = 280;

export function PlayerSheet() {
  const { current, isPlaying, progress, togglePlayback } = usePlayer();
  const { sheetProgress, isExpanded, expand, collapse } = usePlayerUI();
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const collapsedTop = computeCollapsedTop(windowHeight, insets.bottom);
  const startProgress = useSharedValue(0);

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

  const artworkStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      sheetProgress.value,
      [0, 1],
      [44 / ARTWORK_SIZE, 1],
      Extrapolation.CLAMP,
    );
    const collapsedCenterX = 12 + 10 + 22;
    const collapsedCenterY = MINI_PLAYER_HEIGHT / 2;
    const expandedLeft = (windowWidth - ARTWORK_SIZE) / 2;
    const expandedTop = insets.top + 62;
    const left = interpolate(
      sheetProgress.value,
      [0, 1],
      [collapsedCenterX - ARTWORK_SIZE / 2, expandedLeft],
      Extrapolation.CLAMP,
    );
    const top = interpolate(
      sheetProgress.value,
      [0, 1],
      [collapsedCenterY - ARTWORK_SIZE / 2, expandedTop],
      Extrapolation.CLAMP,
    );
    return {
      left,
      top,
      transform: [{ scale }],
      borderRadius: interpolate(sheetProgress.value, [0, 1], [56, 32], Extrapolation.CLAMP),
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
          { position: 'absolute', left: 12, right: 12, top: 0, height: MINI_PLAYER_HEIGHT },
          miniRowStyle,
        ]}
      >
        <GestureDetector gesture={miniPan}>
          <View className="h-full flex-row items-center rounded-3xl border border-line bg-surface pl-[64px] pr-2">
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

      <Animated.View
        style={[StyleSheet.absoluteFill, contentStyle]}
        pointerEvents={isExpanded ? 'auto' : 'none'}
      >
        <FullPlayerContent onCollapse={snapClose} />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[artworkStyle, { overflow: 'hidden' }]}
      >
        <VinylArtwork
          coverUrl={current.coverUrl}
          size={ARTWORK_SIZE}
          isPlaying={isPlaying && isExpanded}
        />
      </Animated.View>
    </Animated.View>
  );
}

