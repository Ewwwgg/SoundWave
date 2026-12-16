import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

export default function NotFoundScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center bg-bg px-6">
      <Ionicons name="compass-outline" size={52} color={colors.accentSoft} />
      <Text className="mt-4 text-center text-2xl font-bold text-ink">Сторінку не знайдено</Text>
      <Text className="mt-2 text-center text-sm text-muted">
        Можливо, посилання застаріло. Повернімося до каталогу подкастів.
      </Text>
      <Pressable
        onPress={() => router.replace('/')}
        className="mt-6 rounded-2xl bg-accent px-6 py-3 active:opacity-80"
      >
        <Text className="text-base font-semibold text-white">На головну</Text>
      </Pressable>
    </View>
  );
}
