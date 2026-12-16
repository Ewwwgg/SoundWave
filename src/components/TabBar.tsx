import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, Text } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_CONTENT_HEIGHT, usePlayerUI } from '@/features/player/PlayerUIContext';
import type { IconName } from '@/lib/categories';
import { useTheme } from '@/theme/ThemeProvider';

const TAB_META: Record<string, { label: string; icon: IconName; activeIcon: IconName }> = {
  index: { label: 'Головна', icon: 'home-outline', activeIcon: 'home' },
  search: { label: 'Пошук', icon: 'search-outline', activeIcon: 'search' },
  library: { label: 'Бібліотека', icon: 'library-outline', activeIcon: 'library' },
};

export function SoundWaveTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { sheetProgress } = usePlayerUI();
  const { colors } = useTheme();
  const totalHeight = TAB_BAR_CONTENT_HEIGHT + insets.bottom;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          sheetProgress.value,
          [0, 1],
          [0, totalHeight + 24],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: totalHeight,
          paddingBottom: insets.bottom,
          borderTopWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.surface,
        },
        animatedStyle,
      ]}
    >
      <Animated.View
        style={{
          height: TAB_BAR_CONTENT_HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingHorizontal: 16,
        }}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = TAB_META[route.name] ?? {
            label: route.name,
            icon: 'ellipse-outline' as IconName,
            activeIcon: 'ellipse' as IconName,
          };

          const onPress = () => {
            if (!isFocused) {
              navigateToTab(route.key);
              void Haptics.selectionAsync().catch(() => undefined);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={meta.label}
              className="flex-1 items-center justify-center py-1 active:opacity-70"
            >
              <Ionicons
                name={isFocused ? meta.activeIcon : meta.icon}
                size={23}
                color={isFocused ? colors.accentSoft : colors.muted}
              />
              <Text
                className={`mt-1 text-[11px] font-medium ${
                  isFocused ? 'text-accentSoft' : 'text-muted'
                }`}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </Animated.View>
    </Animated.View>
  );
}
