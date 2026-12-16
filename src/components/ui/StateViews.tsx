import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import type { IconName } from '@/lib/categories';

export function LoadingState({ label = 'Завантаження…' }: { label?: string }) {
  return (
    <View className="items-center justify-center py-16">
      <ActivityIndicator size="large" color="#C4B5FD" />
      <Text className="mt-3 text-sm text-muted">{label}</Text>
    </View>
  );
}

export function ErrorState({
  title = 'Не вдалося завантажити дані',
  message = 'Перевірте підключення до інтернету та спробуйте ще раз.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <View className="items-center justify-center rounded-3xl border border-line bg-surface px-6 py-10">
      <Ionicons name="cloud-offline-outline" size={40} color="#F87171" />
      <Text className="mt-3 text-center text-base font-semibold text-ink">{title}</Text>
      <Text className="mt-1 text-center text-sm text-muted">{message}</Text>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          className="mt-5 rounded-2xl bg-accent px-5 py-2.5 active:opacity-80"
        >
          <Text className="text-sm font-semibold text-ink">Спробувати ще раз</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  message,
}: {
  icon?: IconName;
  title: string;
  message?: string;
}) {
  return (
    <View className="items-center justify-center rounded-3xl border border-dashed border-line px-6 py-10">
      <Ionicons name={icon} size={36} color="#6B7280" />
      <Text className="mt-3 text-center text-base font-semibold text-ink">{title}</Text>
      {message ? <Text className="mt-1 text-center text-sm text-muted">{message}</Text> : null}
    </View>
  );
}
