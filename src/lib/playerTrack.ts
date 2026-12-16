import type { PlayerTrack } from '@/features/player/types';

export type EpisodeLike = {
  _id: string;
  showId: string;
  title: string;
  audioUrl: string;
  durationSeconds: number;
  publishedAt: number;
  description: string;
};

export type ShowLike = {
  _id: string;
  title: string;
  author: string;
  coverUrl: string;
  description: string;
  category: string;
};

export function toPlayerTrack(episode: EpisodeLike, show: ShowLike): PlayerTrack {
  return {
    episodeId: episode._id,
    showId: show._id,
    title: episode.title,
    showTitle: show.title,
    author: show.author,
    coverUrl: show.coverUrl,
    audioUrl: episode.audioUrl,
    durationSeconds: episode.durationSeconds,
    description: episode.description,
  };
}

export function isPlayerTrack(value: unknown): value is PlayerTrack {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.episodeId === 'string' &&
    typeof record.showId === 'string' &&
    typeof record.title === 'string' &&
    typeof record.showTitle === 'string' &&
    typeof record.author === 'string' &&
    typeof record.coverUrl === 'string' &&
    typeof record.audioUrl === 'string' &&
    typeof record.durationSeconds === 'number' &&
    typeof record.description === 'string'
  );
}
