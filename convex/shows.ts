import { v } from 'convex/values';
import type { Doc } from './_generated/dataModel';
import { query } from './_generated/server';

export type EpisodeWithShow = {
  episode: Doc<'episodes'>;
  show: Doc<'shows'>;
};

const CATEGORIES = ['IT', 'Бізнес', 'Наука', 'Розваги'] as const;

export const list = query({
  args: {},
  handler: async (ctx) => {
    const shows = await ctx.db.query('shows').collect();
    return shows.sort((a, b) => a.title.localeCompare(b.title, 'uk'));
  },
});

export const home = query({
  args: {},
  handler: async (ctx) => {
    const [shows, episodes] = await Promise.all([
      ctx.db.query('shows').collect(),
      ctx.db.query('episodes').collect(),
    ]);

    const showById = new Map(shows.map((show) => [show._id, show] as const));
    const totalDuration = new Map<string, number>();
    for (const episode of episodes) {
      totalDuration.set(episode.showId, (totalDuration.get(episode.showId) ?? 0) + episode.durationSeconds);
    }

    const sortedByLongest = [...shows].sort(
      (a, b) => (totalDuration.get(b._id) ?? 0) - (totalDuration.get(a._id) ?? 0),
    );

    const recommendedShows = [...shows].sort((a, b) => {
      const categoryIndex = CATEGORIES.indexOf(a.category as (typeof CATEGORIES)[number]);
      const otherIndex = CATEGORIES.indexOf(b.category as (typeof CATEGORIES)[number]);
      if (categoryIndex !== otherIndex) {
        return categoryIndex - otherIndex;
      }
      return a.title.localeCompare(b.title, 'uk');
    });

    const latestEpisodes = [...episodes]
      .sort((a, b) => b.publishedAt - a.publishedAt)
      .slice(0, 6)
      .flatMap<EpisodeWithShow>((episode) => {
        const show = showById.get(episode.showId);
        return show ? [{ episode, show }] : [];
      });

    return {
      categories: [...CATEGORIES],
      shows,
      recommendedShows: recommendedShows.slice(0, 4),
      trendingShows: sortedByLongest.slice(0, 4),
      latestEpisodes,
    };
  },
});

export const get = query({
  args: { showId: v.id('shows') },
  handler: async (ctx, args) => {
    const show = await ctx.db.get(args.showId);
    if (!show) {
      return null;
    }
    const episodes = await ctx.db
      .query('episodes')
      .withIndex('by_show', (q) => q.eq('showId', args.showId))
      .collect();
    episodes.sort((a, b) => b.publishedAt - a.publishedAt);
    return { show, episodes };
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const needle = args.query.trim().toLowerCase();
    if (needle.length === 0) {
      return { shows: [] as Doc<'shows'>[], episodes: [] as EpisodeWithShow[] };
    }

    const [shows, episodes] = await Promise.all([
      ctx.db.query('shows').collect(),
      ctx.db.query('episodes').collect(),
    ]);

    const matchedShows = shows.filter((show) =>
      [show.title, show.author, show.category, show.description].some((field) =>
        field.toLowerCase().includes(needle),
      ),
    );
    const matchedShowIds = new Set(matchedShows.map((show) => show._id));
    const showById = new Map(shows.map((show) => [show._id, show] as const));

    const matchedEpisodes = episodes
      .filter((episode) => {
        const show = showById.get(episode.showId);
        const haystack = [
          episode.title,
          episode.description,
          show?.title ?? '',
          show?.author ?? '',
          show?.category ?? '',
        ];
        return haystack.some((field) => field.toLowerCase().includes(needle));
      })
      .sort((a, b) => b.publishedAt - a.publishedAt)
      .flatMap<EpisodeWithShow>((episode) => {
        const show = showById.get(episode.showId);
        return show ? [{ episode, show }] : [];
      });

    return {
      shows: matchedShows.filter((show) => matchedShowIds.has(show._id)),
      episodes: matchedEpisodes,
    };
  },
});
