import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { getLocalDownloadUri, loadDownloads } from '@/features/downloads/downloadsStore';
import { addHistoryEntry } from '@/features/history/historyStore';
import { clampSeek, clampToDuration, isAtEnd, progressOf } from './playbackMath';
import { hasNextTrack, hasPreviousTrack, initialQueueState, queueReducer } from './queue';
import type { PlayerTrack } from './types';

export type PlayerContextValue = {
  current: PlayerTrack | null;
  queue: PlayerTrack[];
  history: PlayerTrack[];
  isPlaying: boolean;
  isBuffering: boolean;
  isLoaded: boolean;
  currentTime: number;
  duration: number;
  progress: number;
  error: string | null;
  canGoNext: boolean;
  canGoPrevious: boolean;
  playTrack: (track: PlayerTrack, upcoming?: PlayerTrack[]) => void;
  playNext: (track: PlayerTrack) => void;
  togglePlayback: () => void;
  seekTo: (seconds: number) => void;
  seekBy: (delta: number) => void;
  next: () => void;
  previous: () => void;
  removeFromQueue: (episodeId: string) => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(queueReducer, initialQueueState);
  const player = useAudioPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);

  const loadedTrackIdRef = useRef<string | null>(null);
  const wantPlayingRef = useRef(false);
  const finishHandledRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void loadDownloads();
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch((error: unknown) => {
      if (!cancelled) {
        console.warn('Не вдалося налаштувати аудіорежим', error);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      try {
        player.clearLockScreenControls();
      } catch (error) {
        console.warn('Не вдалося очистити lock screen controls', error);
      }
    };
  }, [player]);

  useEffect(() => {
    const track = state.current;
    if (!track) {
      if (loadedTrackIdRef.current !== null) {
        loadedTrackIdRef.current = null;
        wantPlayingRef.current = false;
        player.pause();
      }
      return;
    }
    if (loadedTrackIdRef.current === track.episodeId) {
      return;
    }
    loadedTrackIdRef.current = track.episodeId;
    finishHandledRef.current = true;
    wantPlayingRef.current = true;
    const localUri = getLocalDownloadUri(track.episodeId);
    player.replace({ uri: localUri ?? track.audioUrl });
    player.play();
    try {
      player.setActiveForLockScreen(true, {
        title: track.title,
        artist: track.author,
        albumTitle: track.showTitle,
        artworkUrl: track.coverUrl,
      });
    } catch (error) {
      console.warn('Lock screen controls недоступні', error);
    }
  }, [state.current, player]);

  const duration = status.duration > 0 ? status.duration : state.current?.durationSeconds ?? 0;
  const currentTime = clampToDuration(status.currentTime, duration);

  useEffect(() => {
    if (!state.current || !status.isLoaded) {
      return;
    }
    if (!wantPlayingRef.current || status.playing || status.didJustFinish) {
      return;
    }
    player.play();
  }, [status.isLoaded, status.playing, status.didJustFinish, state.current, player]);

  useEffect(() => {
    if (!status.didJustFinish) {
      finishHandledRef.current = false;
      return;
    }
    if (finishHandledRef.current) {
      return;
    }
    finishHandledRef.current = true;
    if (hasNextTrack(state)) {
      dispatch({ type: 'ADVANCE' });
    } else {
      wantPlayingRef.current = false;
      player.pause();
    }
  }, [status.didJustFinish, state, player]);

  const playTrack = useCallback(
    (track: PlayerTrack, upcoming?: PlayerTrack[]) => {
      if (state.current?.episodeId === track.episodeId) {
        wantPlayingRef.current = true;
        if (isAtEnd(currentTime, duration)) {
          void player.seekTo(0).catch(() => undefined);
        }
        player.play();
        dispatch({ type: 'START', track });
        return;
      }
      dispatch({ type: 'START', track, upcoming });
      void addHistoryEntry(track);
    },
    [state.current?.episodeId, currentTime, duration, player],
  );

  const playNext = useCallback((track: PlayerTrack) => {
    dispatch({ type: 'PLAY_NEXT', track });
  }, []);

  const togglePlayback = useCallback(() => {
    if (!state.current) {
      return;
    }
    if (status.playing) {
      wantPlayingRef.current = false;
      player.pause();
      return;
    }
    wantPlayingRef.current = true;
    if (isAtEnd(currentTime, duration)) {
      void player.seekTo(0).catch(() => undefined);
    }
    player.play();
  }, [state.current, status.playing, currentTime, duration, player]);

  const seekTo = useCallback(
    (seconds: number) => {
      if (!state.current) {
        return;
      }
      const target = clampToDuration(seconds, duration);
      void player.seekTo(target).catch((error: unknown) => {
        console.warn('Не вдалося перемотати', error);
      });
    },
    [state.current, duration, player],
  );

  const seekBy = useCallback(
    (delta: number) => {
      seekTo(clampSeek(currentTime, delta, duration));
    },
    [seekTo, currentTime, duration],
  );

  const next = useCallback(() => {
    if (hasNextTrack(state)) {
      dispatch({ type: 'ADVANCE' });
    }
  }, [state]);

  const previous = useCallback(() => {
    if (currentTime > 3) {
      seekTo(0);
      return;
    }
    if (hasPreviousTrack(state)) {
      dispatch({ type: 'GO_BACK' });
    } else {
      seekTo(0);
    }
  }, [currentTime, state, seekTo]);

  const removeFromQueue = useCallback((episodeId: string) => {
    dispatch({ type: 'REMOVE_FROM_QUEUE', episodeId });
  }, []);

  const value = useMemo<PlayerContextValue>(
    () => ({
      current: state.current,
      queue: state.queue,
      history: state.history,
      isPlaying: status.playing,
      isBuffering: status.isBuffering,
      isLoaded: status.isLoaded,
      currentTime,
      duration,
      progress: progressOf(currentTime, duration),
      error: status.error ?? null,
      canGoNext: hasNextTrack(state),
      canGoPrevious: hasPreviousTrack(state),
      playTrack,
      playNext,
      togglePlayback,
      seekTo,
      seekBy,
      next,
      previous,
      removeFromQueue,
    }),
    [
      state,
      status.playing,
      status.isBuffering,
      status.isLoaded,
      status.error,
      currentTime,
      duration,
      playTrack,
      playNext,
      togglePlayback,
      seekTo,
      seekBy,
      next,
      previous,
      removeFromQueue,
    ],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer має використовуватися всередині PlayerProvider');
  }
  return context;
}

