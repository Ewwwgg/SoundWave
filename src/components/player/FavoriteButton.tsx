import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useToast } from '@/components/ToastProvider';
import { useFavoriteEpisode } from '@/features/favorites/useFavoriteEpisode';
import { useTheme } from '@/theme/ThemeProvider';

export function FavoriteButton({
  episodeId,
  size = 22,
  tone = 'auto',
}: {
  episodeId: string;
  size?: number;
  tone?: 'auto' | 'onDark';
}) {
  const { isFavorite, pending, toggleFavorite, isAuthenticated, isAuthLoading } =
    useFavoriteEpisode(episodeId);
  const { showToast } = useToast();
  const { colors } = useTheme();
  const router = useRouter();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (isAuthLoading) {
      return;
    }
    if (!isAuthenticated) {
      showToast('Увійдіть, щоб додавати в улюблене');
      router.push('/auth');
      return;
    }
    scale.value = withSequence(
      withSpring(1.35, { damping: 8, stiffness: 320 }),
      withSpring(1, { damping: 12, stiffness: 240 }),
    );
    void toggleFavorite()
      .then((result) => {
        if (result !== null) {
          showToast(result ? 'Додано до улюблених' : 'Видалено з улюблених');
        }
      })
      .catch((error: unknown) => {
        console.warn('Помилка оновлення улюленого', error);
        showToast('Не вдалося оновити улюблене');
      });
  }, [isAuthLoading, isAuthenticated, router, toggleFavorite, scale, showToast]);

  const activeColor = tone === 'onDark' ? '#F472B6' : colors.heart;
  const inactiveColor = tone === 'onDark' ? '#E4DDFB' : colors.accentSoft;

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={10}
      disabled={pending}
      accessibilityRole="button"
      accessibilityLabel={
        isFavorite
          ? 'Прибрати з улюблених'
          : isAuthenticated
            ? 'Додати до улюблених'
            : 'Увійти, щоб додати до улюблених'
      }
      className="items-center justify-center p-1 active:opacity-70"
    >
      <Animated.View style={animatedStyle}>
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={size}
          color={isFavorite ? activeColor : inactiveColor}
        />
      </Animated.View>
    </Pressable>
  );
}
