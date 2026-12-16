import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

export const EQUALIZER_BAR_COUNT = 4;
export const EQUALIZER_BAR_WIDTH = 3;
export const EQUALIZER_BAR_GAP = 2;
export const EQUALIZER_HEIGHT = 20;
const MIN_LEVEL = 0.3;

function EqualizerBar({
  index,
  height,
  playing,
  color,
}: {
  index: number;
  height: number;
  playing: boolean;
  color: string;
}) {
  const level = useSharedValue(MIN_LEVEL);
  const random = useSharedValue(1);

  useEffect(() => {
    if (!playing) {
      cancelAnimation(level);
      cancelAnimation(random);
      level.value = withTiming(MIN_LEVEL, { duration: 220, easing: Easing.out(Easing.quad) });
      random.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) });
      return () => {
        cancelAnimation(level);
        cancelAnimation(random);
      };
    }
    level.value = withRepeat(
      withTiming(1, { duration: 420 + index * 130, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    random.value = 0.6 + Math.random() * 0.4;
    const timer = setInterval(() => {
      random.value = withTiming(0.6 + Math.random() * 0.4, {
        duration: 220 + Math.random() * 160,
        easing: Easing.inOut(Easing.quad),
      });
    }, 260 + index * 80);
    return () => {
      clearInterval(timer);
      cancelAnimation(level);
      cancelAnimation(random);
    };
  }, [playing, index, level, random]);

  const barStyle = useAnimatedStyle(() => {
    const value = Math.min(1, Math.max(MIN_LEVEL, level.value * random.value));
    return { height: height * value };
  });

  return (
    <Animated.View
      style={[
        {
          width: EQUALIZER_BAR_WIDTH,
          borderRadius: EQUALIZER_BAR_WIDTH / 2,
          backgroundColor: color,
        },
        barStyle,
      ]}
    />
  );
}

export function Equalizer({
  playing,
  color = '#C4B5FD',
  height = EQUALIZER_HEIGHT,
}: {
  playing: boolean;
  color?: string;
  height?: number;
}) {
  return (
    <View
      pointerEvents="none"
      style={{
        height,
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: EQUALIZER_BAR_GAP,
      }}
      accessibilityLabel={playing ? 'Зараз відтворюється' : 'На паузі'}
    >
      {Array.from({ length: EQUALIZER_BAR_COUNT }, (_, index) => (
        <EqualizerBar key={index} index={index} height={height} playing={playing} color={color} />
      ))}
    </View>
  );
}
