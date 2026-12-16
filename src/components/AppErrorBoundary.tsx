import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

type Props = { children: React.ReactNode };
type State = { error: Error | null };

export class AppErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('SoundWave: необроблена помилка', error, info.componentStack);
  }

  private handleRetry = (): void => {
    this.setState({ error: null });
  };

  render(): React.ReactNode {
    if (this.state.error) {
      return (
        <View className="flex-1 items-center justify-center bg-bg px-6">
          <Ionicons name="warning-outline" size={52} color="#EF4444" />
          <Text className="mt-4 text-center text-xl font-bold text-ink">Щось пішло не так</Text>
          <Text className="mt-2 text-center text-sm text-muted">
            Сталася помилка під час роботи застосунку. Спробуйте продовжити або перезапустіть його.
          </Text>
          <Text className="mt-2 text-center text-xs text-muted">{this.state.error.message}</Text>
          <Pressable
            onPress={this.handleRetry}
            className="mt-6 rounded-2xl bg-accent px-6 py-3 active:opacity-80"
          >
            <Text className="text-base font-semibold text-white">Спробувати ще раз</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}
