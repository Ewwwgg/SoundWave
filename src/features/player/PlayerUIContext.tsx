import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { runOnJS, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

export {
  computeCollapsedTop,
  MINI_PLAYER_GAP,
  MINI_PLAYER_HEIGHT,
  TAB_BAR_CONTENT_HEIGHT,
} from './miniPlayerLayout';

type PlayerUIContextValue = {
  sheetProgress: SharedValue<number>;
  /** Смещение прокрутки контента развёрнутого плеера (для параллакса винила). */
  contentScrollY: SharedValue<number>;
  isExpanded: boolean;
  expand: () => void;
  collapse: () => void;
};

const PlayerUIContext = createContext<PlayerUIContextValue | null>(null);

export function PlayerUIProvider({ children }: { children: React.ReactNode }) {
  const sheetProgress = useSharedValue(0);
  const contentScrollY = useSharedValue(0);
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
    () => ({ sheetProgress, contentScrollY, isExpanded, expand, collapse }),
    [sheetProgress, contentScrollY, isExpanded, expand, collapse],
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
