import { api } from '@convex/_generated/api';
import { useQuery } from 'convex/react';

export function useFavorites(enabled: boolean) {
  const items = useQuery(api.favorites.list, enabled ? {} : 'skip');
  return {
    items: items ?? [],
    isLoading: enabled && items === undefined,
  };
}
