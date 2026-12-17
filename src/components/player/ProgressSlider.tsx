import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { type LayoutChangeEvent, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { formatTime } from '@/lib/format';

const THUMB_SIZE = 16;
const TRACK_HEIGHT = 4;
const TOUCH_HEIGHT = 34;

export function ProgressSlider({
  currentTime,
  duration,
  onSeek,
  showTimes = true,
}: {
  currentTime: number;
  duration: number;
  onSeek: (seconds: number) => void;
  showTimes?: boolean;
}) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [scrubSeconds, setScrubSeconds] = useState<number | null>(null);
  const progress = useSharedValue(0);
  const dragProgress = useSharedValue(0);
  const isScrubbing = useSharedValue(false);
  const lastHapticBucket = useSharedValue(-1);

  useEffect(() => {
    if (isScrubbing.value) {
      return;
    }
    const next = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
    progress.value = withTiming(next, { duration: 200 });
  }, [currentTime, duration, progress, isScrubbing]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  }, []);

  const notifyScrub = useCallback(
    (fraction: number) => {
      const clamped = Math.min(1, Math.max(0, fraction));
      setScrubSeconds(clamped * duration);
    },
    [duration],
  );

  const commitSeek = useCallback(
    (fraction: number) => {
      const clamped = Math.min(1, Math.max(0, fraction));
      setScrubSeconds(null);
      onSeek(clamped * duration);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    },
    [duration, onSeek],
  );

  const triggerTick = useCallback(() => {
    void Haptics.selectionAsync().catch(() => undefined);
  }, []);

  const pan = useMemo(() => {
    return Gesture.Pan()
      .minDistance(0)
      .onBegin((event) => {
        if (trackWidth <= 0) {
          return;
        }
        const fraction = Math.min(1, Math.max(0, event.x / trackWidth));
        isScrubbing.value = true;
        dragProgress.value = fraction;
        progress.value = fraction;
        lastHapticBucket.value = Math.floor(fraction * 10);
        runOnJS(notifyScrub)(fraction);
        runOnJS(triggerTick)();
      })
      .onUpdate((event) => {
        if (trackWidth <= 0) {
          return;
        }
        const fraction = Math.min(1, Math.max(0, event.x / trackWidth));
        dragProgress.value = fraction;
        progress.value = fraction;
        const bucket = Math.floor(fraction * 10);
        if (bucket !== lastHapticBucket.value) {
          lastHapticBucket.value = bucket;
          runOnJS(triggerTick)();
        }
        runOnJS(notifyScrub)(fraction);
      })
      .onEnd((event) => {
        if (trackWidth <= 0) {
          return;
        }
        const fraction = Math.min(1, Math.max(0, event.x / trackWidth));
        isScrubbing.value = false;
        runOnJS(commitSeek)(fraction);
      })
      .onFinalize(() => {
        isScrubbing.value = false;
      });
  }, [
    trackWidth,
    isScrubbing,
    dragProgress,
    progress,
    lastHapticBucket,
    notifyScrub,
    triggerTick,
    commitSeek,
  ]);

  const fillStyle = useAnimatedStyle(() => ({
    width: progress.value * trackWidth,
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * Math.max(0, trackWidth - THUMB_SIZE) }],
  }));

  const displayTime = scrubSeconds ?? currentTime;

  return (
    <View>
      <GestureDetector gesture={pan}>
        <View
          onLayout={handleLayout}
          style={{ height: TOUCH_HEIGHT }}
          accessibilityRole="adjustable"
          accessibilityLabel="Повзунок перемотування"
          accessibilityValue={{
            min: 0,
            max: Math.round(duration),
            now: Math.round(currentTime),
          }}
        >
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: (TOUCH_HEIGHT - TRACK_HEIGHT) / 2,
              height: TRACK_HEIGHT,
              borderRadius: 2,
              backgroundColor: '#2A2A3C',
            }}
          />
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: 0,
                top: (TOUCH_HEIGHT - TRACK_HEIGHT) / 2,
                height: TRACK_HEIGHT,
                borderRadius: 2,
                backgroundColor: '#8B5CF6',
              },
              fillStyle,
            ]}
          />
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: 0,
                top: (TOUCH_HEIGHT - THUMB_SIZE) / 2,
                width: THUMB_SIZE,
                height: THUMB_SIZE,
                borderRadius: THUMB_SIZE / 2,
                backgroundColor: '#F5F3FF',
              },
              thumbStyle,
            ]}
          />
        </View>
      </GestureDetector>
      {showTimes ? (
        <View className="-mt-1 flex-row justify-between">
          <Text className="text-xs text-white/70">{formatTime(displayTime)}</Text>
          <Text className="text-xs text-white/70">{formatTime(duration)}</Text>
        </View>
      ) : null}
    </View>
  );
}
