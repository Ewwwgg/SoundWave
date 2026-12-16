import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Equalizer } from '@/components/player/Equalizer';
import { FavoriteButton } from '@/components/player/FavoriteButton';
import { useToast } from '@/components/ToastProvider';
import { usePlayer } from '@/features/player/PlayerContext';
import type { PlayerTrack } from '@/features/player/types';
import { formatDurationHuman, formatPublishedDate } from '@/lib/format';
import { toPlayerTrack, type EpisodeLike, type ShowLike } from '@/lib/playerTrack';
import { useTheme } from '@/theme/ThemeProvider';

const MAX_SWIPE = 112;
const QUEUE_THRESHOLD = 76;

export function EpisodeRow({
  episode,
  show,
  upcoming,
  subtitleOverride,
  trailing,
}: {
  episode: EpisodeLike;
  show: ShowLike;
  upcoming?: PlayerTrack[];
  subtitleOverride?: string;
  trailing?: React.ReactNode;
}) {
  const { current, isPlaying, playTrack, playNext, togglePlayback } = usePlayer();
  const { showToast } = useToast();
  const { colors } = useTheme();
  const translateX = useSharedValue(0);

  const isActive = current?.episodeId === episode._id;
  const track = useMemo(() => toPlayerTrack(episode, show), [episode, show]);

  const handlePlay = useCallback(() => {
    void Haptics.selectionAsync().catch(() => undefined);
    if (isActive) {
      togglePlayback();
      return;
    }
    const following = upcoming?.filter((item) => item.episodeId !== episode._id);
    playTrack(track, following);
  }, [isActive, togglePlayback, upcoming, playTrack, track, episode._id]);

  const handleAddToQueue = useCallback(() => {
    if (current?.episodeId === episode._id) {
      showToast('Цей випуск уже відтворюється');
      return;
    }
    playNext(track);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    showToast('Додано наступним у черзі');
  }, [current?.episodeId, episode._id, playNext, track, showToast]);

  const pan = useMemo(() => {
    return Gesture.Pan()
      .activeOffsetX(14)
      .failOffsetY([-14, 14])
      .onUpdate((event) => {
        translateX.value = Math.min(MAX_SWIPE, Math.max(0, event.translationX));
      })
      .onEnd((event) => {
        const shouldQueue = translateX.value >= QUEUE_THRESHOLD || event.velocityX > 800;
        if (shouldQueue) {
          runOnJS(handleAddToQueue)();
        }
        translateX.value = withSpring(0, { damping: 20, stiffness: 220, mass: 0.8 });
      })
      .onFinalize(() => {
        translateX.value = withSpring(0, { damping: 20, stiffness: 220, mass: 0.8 });
      });
  }, [translateX, handleAddToQueue]);

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const actionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, 48], [0, 1], Extrapolation.CLAMP),
  }));

  const iconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [10, 72], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(translateX.value, [0, 72], [-18, 0], Extrapolation.CLAMP) },
      { scale: interpolate(translateX.value, [0, 72], [0.6, 1], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <View className="overflow-hidden rounded-3xl">
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.accent,
            paddingHorizontal: 16,
          },
          actionStyle,
        ]}
      >
        <Animated.View style={[iconStyle, { flexDirection: 'row', alignItems: 'center' }]}>
          <Ionicons name="list" size={22} color="#FFFFFF" />
          <Text className="ml-2 text-sm font-semibold text-white">Далі в черзі</Text>
        </Animated.View>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            rowStyle,
            {
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.surface,
              paddingHorizontal: 12,
              paddingVertical: 12,
            },
          ]}
        >
          <Pressable
            onPress={handlePlay}
            className="flex-1 flex-row items-center active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel={isActive && isPlaying ? 'Пауза' : 'Відтворити випуск'}
          >
            <Image
              source={{ uri: show.coverUrl }}
              style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: colors.elevated }}
              contentFit="cover"
              transition={200}
              cachePolicy="memory-disk"
            />
            <View className="ml-3 flex-1">
              <View className="flex-row items-center">
                <Text
                  numberOfLines={2}
                  className={`flex-1 text-sm font-semibold ${isActive ? 'text-accentSoft' : 'text-ink'}`}
                >
                  {episode.title}
                </Text>
                {isActive ? (
                  <View className="ml-2">
                    <Equalizer playing={isPlaying} scale={0.85} color={colors.accent} />
                  </View>
                ) : null}
              </View>
              <Text numberOfLines={1} className="mt-1 text-xs text-muted">
                {subtitleOverride ??
                  `${show.title} · ${formatPublishedDate(episode.publishedAt)} · ${formatDurationHuman(episode.durationSeconds)}`}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={handlePlay}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={isActive && isPlaying ? 'Пауза' : 'Відтворити'}
            className={`ml-1 h-10 w-10 items-center justify-center rounded-full active:opacity-70 ${
              isActive ? 'bg-accent' : 'bg-elevated'
            }`}
          >
            <Ionicons
              name={isActive && isPlaying ? 'pause' : 'play'}
              size={20}
              color={isActive ? '#FFFFFF' : colors.ink}
              style={isActive && isPlaying ? undefined : { marginLeft: 2 }}
            />
          </Pressable>

          <View className="ml-1">
            <FavoriteButton episodeId={episode._id} />
          </View>
          {trailing ? <View className="ml-1">{trailing}</View> : null}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

