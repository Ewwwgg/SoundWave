import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { KaraokeLine } from '@/data/episodeExtras';
import { progressOf } from '@/features/player/playbackMath';

function KaraokeLineView({
  line,
  active,
  progress,
  onPress,
}: {
  line: KaraokeLine;
  active: boolean;
  progress: number;
  onPress: () => void;
}) {
  const highlight = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    highlight.value = withTiming(active ? 1 : 0, { duration: 260 });
  }, [active, highlight]);

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(highlight.value, [0, 1], ['#8B90A6', '#FFFFFF']),
    transform: [{ scale: 0.97 + 0.03 * highlight.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Перемотати до тези: ${line.text}`}
      className="mb-3 active:opacity-80"
    >
      <Animated.Text
        style={[{ fontSize: 15, lineHeight: 22, fontWeight: '600' }, textStyle]}
      >
        {line.text}
      </Animated.Text>
      {active ? (
        <View className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-white/15">
          <View
            style={{ width: `${Math.round(progress * 100)}%` }}
            className="h-full rounded-full bg-accentSoft"
          />
        </View>
      ) : null}
    </Pressable>
  );
}

export function KaraokeLyrics({
  lines,
  currentTime,
  onSeek,
}: {
  lines: KaraokeLine[];
  currentTime: number;
  onSeek: (seconds: number) => void;
}) {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<number[]>([]);
  const [viewportHeight, setViewportHeight] = useState(0);

  let activeIndex = lines.findIndex(
    (line) => currentTime >= line.start && currentTime < line.end,
  );
  if (activeIndex === -1 && lines.length > 0) {
    const last = lines[lines.length - 1];
    if (last && currentTime >= last.end) {
      activeIndex = lines.length - 1;
    }
  }

  const activeLine = activeIndex >= 0 ? lines[activeIndex] : undefined;
  const lineProgress = activeLine
    ? progressOf(currentTime - activeLine.start, activeLine.end - activeLine.start)
    : 0;

  useEffect(() => {
    if (activeIndex < 0 || viewportHeight <= 0) {
      return;
    }
    const y = offsets.current[activeIndex] ?? activeIndex * 64;
    scrollRef.current?.scrollTo({
      y: Math.max(0, y - viewportHeight / 2 + 32),
      animated: true,
    });
  }, [activeIndex, viewportHeight]);

  return (
    <ScrollView
      ref={scrollRef}
      style={{ maxHeight: 196, marginTop: 12 }}
      onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
      showsVerticalScrollIndicator={false}
    >
      {lines.map((line, index) => (
        <View
          key={`${line.start}-${index}`}
          onLayout={(event) => {
            offsets.current[index] = event.nativeEvent.layout.y;
          }}
        >
          <KaraokeLineView
            line={line}
            active={index === activeIndex}
            progress={index === activeIndex ? lineProgress : 0}
            onPress={() => onSeek(line.start)}
          />
        </View>
      ))}
    </ScrollView>
  );
}
