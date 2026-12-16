import { Ionicons } from '@expo/vector-icons';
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

export function FavoriteButton({
  episodeId,
  size = 22,
}: {
  episodeId: string;
  size?: number;
}) {
  const { isFavorite, pending, toggleFavorite } = useFavoriteEpisode(episodeId);
  const { showToast } = useToast();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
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
  }, [toggleFavorite, scale, showToast]);

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={10}
      disabled={pending}
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Прибрати з улюблених' : 'Додати до улюблених'}
      className="items-center justify-center p-1 active:opacity-70"
    >
      <Animated.View style={animatedStyle}>
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={size}
          color={isFavorite ? '#F472B6' : '#C4B5FD'}
        />
      </Animated.View>
    </Pressable>
  );
}
