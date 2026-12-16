import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

export function ConvexConfigScreen() {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center bg-bg px-6">
      <Ionicons name="cloud-offline-outline" size={52} color={colors.accentSoft} />
      <Text className="mt-4 text-center text-2xl font-bold text-ink">
        Потрібне підключення до Convex
      </Text>
      <Text className="mt-3 text-center text-sm leading-5 text-muted">
        Не знайдено змінну EXPO_PUBLIC_CONVEX_URL. Запустіть «npx convex dev» у папці проєкту, щоб
        створити .env.local, або додайте URL свого деплою вручну.
      </Text>
      <Text className="mt-4 text-center text-xs text-accentSoft">
        Після цього перезапустіть застосунок.
      </Text>
    </View>
  );
}
