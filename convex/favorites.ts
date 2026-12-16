import { getAuthUserId } from '@convex-dev/auth/server';
import { v } from 'convex/values';
import type { Doc } from './_generated/dataModel';
import { mutation, query } from './_generated/server';

export type FavoriteItem = {
  favoriteId: Doc<'userFavorites'>['_id'];
  savedAt: number;
  episode: Doc<'episodes'>;
  show: Doc<'shows'>;
};

export const list = query({
  args: {},
  handler: async (ctx): Promise<FavoriteItem[]> => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return [];
    }

    const favorites = await ctx.db
      .query('userFavorites')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect();

    const items: FavoriteItem[] = [];
    for (const favorite of favorites) {
      const episode = await ctx.db.get(favorite.episodeId);
      if (!episode) {
        continue;
      }
      const show = await ctx.db.get(episode.showId);
      if (!show) {
        continue;
      }
      items.push({
        favoriteId: favorite._id,
        savedAt: favorite.savedAt,
        episode,
        show,
      });
    }

    return items.sort((a, b) => b.savedAt - a.savedAt);
  },
});

export const isFavorite = query({
  args: { episodeId: v.id('episodes') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return false;
    }
    const existing = await ctx.db
      .query('userFavorites')
      .withIndex('by_user_episode', (q) =>
        q.eq('userId', userId).eq('episodeId', args.episodeId),
      )
      .first();
    return existing !== null;
  },
});

export const toggle = mutation({
  args: { episodeId: v.id('episodes') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error('Потрібно увійти в акаунт');
    }

    const existing = await ctx.db
      .query('userFavorites')
      .withIndex('by_user_episode', (q) =>
        q.eq('userId', userId).eq('episodeId', args.episodeId),
      )
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { isFavorite: false };
    }

    const episode = await ctx.db.get(args.episodeId);
    if (!episode) {
      throw new Error('Епізод не знайдено');
    }

    await ctx.db.insert('userFavorites', {
      userId,
      episodeId: args.episodeId,
      savedAt: Date.now(),
    });
    return { isFavorite: true };
  },
});
