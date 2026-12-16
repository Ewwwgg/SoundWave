import { Image } from 'expo-image';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { getVinylGeometry } from '@/features/player/vinylGeometry';

const DISC_COLOR = '#0A0A11';
const GROOVE_COLOR = 'rgba(255, 255, 255, 0.10)';
const RIM_BORDER_COLOR = 'rgba(255, 255, 255, 0.14)';
const HOLE_COLOR = '#050509';
const HOLE_BORDER_COLOR = 'rgba(255, 255, 255, 0.24)';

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
  const geometry = getVinylGeometry(size);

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
    <Animated.View
      style={[
        styles.disc,
        {
          width: geometry.size,
          height: geometry.size,
          borderRadius: geometry.size / 2,
        },
        rotationStyle,
      ]}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: geometry.size,
          height: geometry.size,
          borderRadius: geometry.size / 2,
          borderWidth: geometry.rimBorderWidth,
          borderColor: RIM_BORDER_COLOR,
        }}
      />

      {geometry.grooves.map((groove) => (
        <View
          key={groove.ratio}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: groove.inset,
            top: groove.inset,
            width: groove.diameter,
            height: groove.diameter,
            borderRadius: groove.diameter / 2,
            borderWidth: geometry.grooveWidth,
            borderColor: GROOVE_COLOR,
          }}
        />
      ))}

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: geometry.coverInset,
          top: geometry.coverInset,
          width: geometry.coverSize,
          height: geometry.coverSize,
          borderRadius: geometry.coverSize / 2,
          overflow: 'hidden',
        }}
      >
        <Image
          source={{ uri: coverUrl }}
          style={{ width: geometry.coverSize, height: geometry.coverSize }}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />
      </View>

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: geometry.holeInset,
          top: geometry.holeInset,
          width: geometry.holeSize,
          height: geometry.holeSize,
          borderRadius: geometry.holeSize / 2,
          backgroundColor: HOLE_COLOR,
          borderWidth: geometry.holeBorderWidth,
          borderColor: HOLE_BORDER_COLOR,
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  disc: {
    backgroundColor: DISC_COLOR,
  },
});

