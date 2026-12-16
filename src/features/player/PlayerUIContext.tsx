import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { runOnJS, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

export const TAB_BAR_CONTENT_HEIGHT = 58;
export const MINI_PLAYER_HEIGHT = 64;
export const MINI_PLAYER_GAP = 8;

export function computeCollapsedTop(windowHeight: number, bottomInset: number): number {
  return Math.max(
    160,
    windowHeight - (TAB_BAR_CONTENT_HEIGHT + bottomInset) - MINI_PLAYER_HEIGHT - MINI_PLAYER_GAP,
  );
}

type PlayerUIContextValue = {
  sheetProgress: SharedValue<number>;
  isExpanded: boolean;
  expand: () => void;
  collapse: () => void;
};

const PlayerUIContext = createContext<PlayerUIContextValue | null>(null);

export function PlayerUIProvider({ children }: { children: React.ReactNode }) {
  const sheetProgress = useSharedValue(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const expand = useCallback(() => {
    setIsExpanded(true);
    sheetProgress.value = withSpring(1, { damping: 22, stiffness: 170, mass: 0.9 });
  }, [sheetProgress]);

  const collapse = useCallback(() => {
    sheetProgress.value = withSpring(
      0,
      { damping: 24, stiffness: 190, mass: 0.9 },
      (finished) => {
        'worklet';
        if (finished) {
          runOnJS(setIsExpanded)(false);
        }
      },
    );
  }, [sheetProgress]);

  const value = useMemo<PlayerUIContextValue>(
    () => ({ sheetProgress, isExpanded, expand, collapse }),
    [sheetProgress, isExpanded, expand, collapse],
  );

  return <PlayerUIContext.Provider value={value}>{children}</PlayerUIContext.Provider>;
}

export function usePlayerUI(): PlayerUIContextValue {
  const context = useContext(PlayerUIContext);
  if (!context) {
    throw new Error('usePlayerUI має використовуватися всередині PlayerUIProvider');
  }
  return context;
}
