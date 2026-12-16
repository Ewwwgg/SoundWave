import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { useUserId } from '@/features/user/useUserId';

export function useFavoriteEpisode(episodeId?: string) {
  const userId = useUserId();
  const canQuery = Boolean(userId && episodeId);
  const isFavorite = useQuery(
    api.favorites.isFavorite,
    canQuery
      ? { userId: userId as string, episodeId: episodeId as Id<'episodes'> }
      : 'skip',
  );
  const toggle = useMutation(api.favorites.toggle);
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (isFavorite !== undefined) {
      setOptimistic(null);
    }
  }, [isFavorite]);

  const serverValue = isFavorite === true;
  const value = optimistic ?? serverValue;

  const toggleFavorite = useCallback(async (): Promise<boolean | null> => {
    if (!userId || !episodeId || pending) {
      return null;
    }
    const nextValue = !value;
    setOptimistic(nextValue);
    setPending(true);
    try {
      const result = await toggle({
        userId,
        episodeId: episodeId as Id<'episodes'>,
      });
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      return result.isFavorite;
    } catch (error) {
      setOptimistic(null);
      throw error;
    } finally {
      setPending(false);
    }
  }, [userId, episodeId, pending, toggle, value]);

  return {
    isFavorite: value,
    isLoading: canQuery && isFavorite === undefined,
    pending,
    userId,
    toggleFavorite,
  };
}
