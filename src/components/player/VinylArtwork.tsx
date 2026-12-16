import { Image } from 'expo-image';
import React, { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

export function VinylArtwork({
  coverUrl,
  size,
  isPlaying,
}: {
  coverUrl: string;
  size: number;
  isPlaying: boolean;
}) {
  const angle = useSharedValue(0);

  useEffect(() => {
    if (!isPlaying) {
      cancelAnimation(angle);
      return;
    }
    const start = angle.value % 360;
    angle.value = start;
    angle.value = withRepeat(
      withTiming(start + 360, { duration: 8000, easing: Easing.linear }),
      -1,
    );
    return () => {
      cancelAnimation(angle);
    };
  }, [isPlaying, angle]);

  const rotationStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${angle.value}deg` }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, rotationStyle]}>
      <Image
        source={{ uri: coverUrl }}
        style={{ width: size, height: size }}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />
    </Animated.View>
  );
}
