import { useConvexAuth } from '@convex-dev/auth/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';

export function useFavoriteEpisode(episodeId?: string) {
  const { isLoading: isAuthLoading, isAuthenticated } = useConvexAuth();
  const canQuery = Boolean(isAuthenticated && episodeId);
  const isFavorite = useQuery(
    api.favorites.isFavorite,
    canQuery ? { episodeId: episodeId as Id<'episodes'> } : 'skip',
  );
  const toggle = useMutation(api.favorites.toggle);
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (isFavorite !== undefined) {
      setOptimistic(null);
    }
  }, [isFavorite]);

  useEffect(() => {
    setOptimistic(null);
  }, [isAuthenticated]);

  const serverValue = isFavorite === true;
  const value = optimistic ?? serverValue;

  const toggleFavorite = useCallback(async (): Promise<boolean | null> => {
    if (!isAuthenticated || !episodeId || pending) {
      return null;
    }
    const nextValue = !value;
    setOptimistic(nextValue);
    setPending(true);
    try {
      const result = await toggle({ episodeId: episodeId as Id<'episodes'> });
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      return result.isFavorite;
    } catch (error) {
      setOptimistic(null);
      throw error;
    } finally {
      setPending(false);
    }
  }, [isAuthenticated, episodeId, pending, toggle, value]);

  return {
    isFavorite: value,
    isLoading: isAuthLoading || (canQuery && isFavorite === undefined),
    isAuthLoading,
    isAuthenticated,
    pending,
    toggleFavorite,
  };
}
