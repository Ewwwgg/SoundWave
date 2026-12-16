import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export function GradientBackground({ color }: { color: string }) {
  const [current, setCurrent] = useState(color);
  const [previous, setPrevious] = useState<string | null>(null);
  const fade = useSharedValue(1);

  useEffect(() => {
    if (color === current) {
      return;
    }
    setPrevious(current);
    setCurrent(color);
    fade.value = 0;
    fade.value = withTiming(1, { duration: 650 });
  }, [color, current, fade]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {previous ? (
        <LinearGradient
          colors={[previous, '#0B0B12']}
          locations={[0, 0.9]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <Animated.View style={[StyleSheet.absoluteFill, fadeStyle]}>
        <LinearGradient
          colors={[current, '#0B0B12']}
          locations={[0, 0.9]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <LinearGradient
        colors={['transparent', '#0B0B12']}
        locations={[0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
