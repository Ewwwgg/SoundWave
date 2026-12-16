import { authTables } from '@convex-dev/auth/server';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // Службові таблиці Convex Auth (users, authAccounts, authSessions, ...).
  ...authTables,

  shows: defineTable({
    title: v.string(),
    author: v.string(),
    coverUrl: v.string(),
    description: v.string(),
    category: v.string(),
  }),

  episodes: defineTable({
    showId: v.id('shows'),
    title: v.string(),
    audioUrl: v.string(),
    durationSeconds: v.number(),
    publishedAt: v.number(),
    description: v.string(),
  }).index('by_show', ['showId']),

  userFavorites: defineTable({
    userId: v.string(),
    episodeId: v.id('episodes'),
    savedAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_episode', ['userId', 'episodeId']),
});
