import { api } from '@convex/_generated/api';
import { useQuery } from 'convex/react';

export function useFavorites(userId: string | null) {
  const items = useQuery(api.favorites.list, userId ? { userId } : 'skip');
  return {
    items: items ?? [],
    isLoading: Boolean(userId) && items === undefined,
  };
}
