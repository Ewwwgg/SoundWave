import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const BAR_HEIGHTS = [9, 15, 12, 18] as const;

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
  const pulse = useSharedValue(0.45);
  const random = useSharedValue(1);

  useEffect(() => {
    if (!playing) {
      pulse.value = withTiming(0.35, { duration: 220 });
      random.value = withTiming(1, { duration: 220 });
      return;
    }
    pulse.value = withRepeat(
      withTiming(1, { duration: 380 + index * 110, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    random.value = 0.65 + Math.random() * 0.5;
    const timer = setInterval(() => {
      random.value = withTiming(0.55 + Math.random() * 0.85, {
        duration: 200 + Math.random() * 180,
        easing: Easing.inOut(Easing.quad),
      });
    }, 240 + index * 70);
    return () => {
      clearInterval(timer);
    };
  }, [playing, index, pulse, random]);

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: Math.min(1.5, Math.max(0.25, pulse.value * random.value)) }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: 3,
          height,
          borderRadius: 2,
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
  scale = 1,
}: {
  playing: boolean;
  color?: string;
  scale?: number;
}) {
  return (
    <View
      className="flex-row items-center"
      style={{ height: 18 * scale, gap: 2 * scale }}
      accessibilityLabel={playing ? 'Зараз відтворюється' : 'На паузі'}
    >
      {BAR_HEIGHTS.map((height, index) => (
        <EqualizerBar
          key={index}
          index={index}
          height={height * scale}
          playing={playing}
          color={color}
        />
      ))}
    </View>
  );
}
