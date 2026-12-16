import { Image } from 'expo-image';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { categoryMeta } from '@/lib/categories';
import type { ShowLike } from '@/lib/playerTrack';
import { useTheme } from '@/theme/ThemeProvider';

export function ShowCard({
  show,
  onPress,
  width = 150,
}: {
  show: ShowLike;
  onPress: () => void;
  width?: number;
}) {
  const meta = categoryMeta(show.category);
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ width }} className="active:opacity-80">
      <Image
        source={{ uri: show.coverUrl }}
        style={{ width, height: width, borderRadius: 20, backgroundColor: colors.elevated }}
        contentFit="cover"
        transition={250}
        cachePolicy="memory-disk"
      />
      <View className="mt-2 flex-row">
        <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: `${meta.color}33` }}>
          <Text className="text-[10px] font-semibold" style={{ color: meta.color }}>
            {show.category}
          </Text>
        </View>
      </View>
      <Text numberOfLines={2} className="mt-1 text-sm font-semibold text-ink">
        {show.title}
      </Text>
      <Text numberOfLines={1} className="text-xs text-muted">
        {show.author}
      </Text>
    </Pressable>
  );
}
