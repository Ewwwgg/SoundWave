import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { View } from 'react-native';
import { PlayerSheet } from '@/components/player/PlayerSheet';
import { SoundWaveTabBar } from '@/components/TabBar';
import { PlayerUIProvider } from '@/features/player/PlayerUIContext';

export default function TabsLayout() {
  return (
    <PlayerUIProvider>
      <View className="flex-1 bg-bg">
        <Tabs
          screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: '#0B0B12' },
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
