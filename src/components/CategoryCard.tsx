import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CATEGORY_META, type Category } from '@/lib/categories';

export function CategoryCard({
  category,
  onPress,
}: {
  category: Category;
  onPress: () => void;
}) {
  const meta = CATEGORY_META[category];
  return (
    <Pressable onPress={onPress} style={{ width: 152 }} className="active:opacity-80">
      <LinearGradient
        colors={meta.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 22, padding: 14, height: 106, justifyContent: 'space-between' }}
      >
        <View className="h-9 w-9 items-center justify-center rounded-full bg-black/25">
          <Ionicons name={meta.icon} size={19} color="#FFFFFF" />
        </View>
        <View>
          <Text className="text-base font-bold text-white">{meta.title}</Text>
          <Text numberOfLines={1} className="text-[11px] text-white/80">
            {meta.subtitle}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}
