import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getHistorySnapshot,
  loadHistory,
  subscribeHistory,
  type HistoryEntry,
} from './historyStore';

export function useHistory(): { entries: HistoryEntry[]; isLoading: boolean } {
  const entries = useSyncExternalStore(subscribeHistory, getHistorySnapshot, getHistorySnapshot);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void loadHistory().then(() => {
      if (active) {
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { entries, isLoading };
}
