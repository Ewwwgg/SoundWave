import React from 'react';
import { View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ScreenProps = ViewProps & { children: React.ReactNode };

export function Screen({ children, className, style, ...rest }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className={`flex-1 bg-bg ${className ?? ''}`}
      style={[{ paddingTop: insets.top }, style]}
      {...rest}
    >
      {children}
    </View>
  );
}
