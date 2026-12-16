import '../global.css';

import { Ionicons } from '@expo/vector-icons';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppErrorBoundary } from '@/components/AppErrorBoundary';
import { ConvexConfigScreen } from '@/components/ConvexConfigScreen';
import { ToastProvider } from '@/components/ToastProvider';
import { PlayerProvider } from '@/features/player/PlayerContext';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;
const convexClient = convexUrl
  ? new ConvexReactClient(convexUrl, { unsavedChangesWarning: false })
  : null;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(Ionicons.font);
  const ready = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  if (!convexClient) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="light" />
        <ConvexConfigScreen />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ConvexProvider client={convexClient}>
          <PlayerProvider>
            <ToastProvider>
              <AppErrorBoundary>
                <StatusBar style="light" />
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: '#0B0B12' },
                  }}
                >
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="show/[id]" options={{ animation: 'slide_from_right' }} />
                </Stack>
              </AppErrorBoundary>
            </ToastProvider>
          </PlayerProvider>
        </ConvexProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
