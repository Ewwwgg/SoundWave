import '../global.css';

import { Ionicons } from '@expo/vector-icons';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { ConvexReactClient } from 'convex/react';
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
import { secureTokenStorage } from '@/lib/authStorage';
import { convexLogger } from '@/lib/convexLogger';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;
const convexClient = convexUrl
  ? new ConvexReactClient(convexUrl, { unsavedChangesWarning: false, logger: convexLogger })
  : null;

function AppShell() {
  const { scheme, colors } = useTheme();
  const statusBarStyle = scheme === 'dark' ? 'light' : 'dark';

  if (!convexClient) {
    return (
      <>
        <StatusBar style={statusBarStyle} />
        <ConvexConfigScreen />
      </>
    );
  }

  return (
    <SafeAreaProvider>
      <ConvexAuthProvider
        client={convexClient}
        storage={secureTokenStorage}
        shouldHandleCode={false}
      >
        <PlayerProvider>
          <ToastProvider>
            <AppErrorBoundary>
              <StatusBar style={statusBarStyle} />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.bg },
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="show/[id]" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="auth" options={{ animation: 'slide_from_bottom' }} />
              </Stack>
            </AppErrorBoundary>
          </ToastProvider>
        </PlayerProvider>
      </ConvexAuthProvider>
    </SafeAreaProvider>
  );
}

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

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
