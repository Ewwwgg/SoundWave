import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@/lib/categories';
import { useTheme } from '@/theme/ThemeProvider';

type IconButtonProps = {
  name: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  color?: string;
  active?: boolean;
  disabled?: boolean;
  variant?: 'ghost' | 'surface' | 'accent';
  style?: StyleProp<ViewStyle>;
  hitSlop?: number;
};

export function IconButton({
  name,
  onPress,
  accessibilityLabel,
  size = 22,
  color,
  active = false,
  disabled = false,
  variant = 'ghost',
  style,
  hitSlop = 8,
}: IconButtonProps) {
  const { colors } = useTheme();
  const containerClass =
    variant === 'surface'
      ? 'h-11 w-11 items-center justify-center rounded-full bg-elevated'
      : variant === 'accent'
        ? 'h-14 w-14 items-center justify-center rounded-full bg-accent'
        : 'h-10 w-10 items-center justify-center rounded-full';
  const iconColor =
    color ?? (active ? colors.heart : variant === 'accent' ? '#FFFFFF' : colors.ink);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected: active }}
      style={style}
      className={`${containerClass} ${disabled ? 'opacity-40' : 'active:opacity-70'}`}
    >
      <Ionicons name={name} size={size} color={iconColor} />
    </Pressable>
  );
}
