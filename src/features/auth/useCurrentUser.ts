import { useConvexAuth } from '@convex-dev/auth/react';
import { api } from '@convex/_generated/api';
import { useQuery } from 'convex/react';

export function useCurrentUser() {
  const { isLoading: isAuthLoading, isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : 'skip');

  return {
    user: me ?? null,
    isAuthenticated,
    isLoading: isAuthLoading || (isAuthenticated && me === undefined),
  };
}
