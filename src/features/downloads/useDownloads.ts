import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getDownloadProgressSnapshot,
  getDownloadsSnapshot,
  loadDownloads,
  subscribeDownloads,
  type DownloadRecord,
} from './downloadsStore';

export function useDownloads(): {
  records: DownloadRecord[];
  progress: Record<string, number>;
  isLoading: boolean;
} {
  const records = useSyncExternalStore(
    subscribeDownloads,
    getDownloadsSnapshot,
    getDownloadsSnapshot,
  );
  const progress = useSyncExternalStore(
    subscribeDownloads,
    getDownloadProgressSnapshot,
    getDownloadProgressSnapshot,
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void loadDownloads().then(() => {
      if (active) {
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { records, progress, isLoading };
}
