import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { View } from 'react-native';
import { PlayerSheet } from '@/components/player/PlayerSheet';
import { SoundWaveTabBar } from '@/components/TabBar';
import { PlayerUIProvider } from '@/features/player/PlayerUIContext';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <PlayerUIProvider>
      <View className="flex-1 bg-bg">
        <Tabs
          screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: colors.bg },
          }}
          tabBar={(props) => <SoundWaveTabBar {...props} />}
        >
          <Tabs.Screen name="index" options={{ title: 'Головна' }} />
          <Tabs.Screen name="search" options={{ title: 'Пошук' }} />
          <Tabs.Screen name="library" options={{ title: 'Бібліотека' }} />
        </Tabs>
        <PlayerSheet />
      </View>
    </PlayerUIProvider>
  );
}
