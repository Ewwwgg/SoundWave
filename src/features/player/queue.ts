import type { PlayerTrack } from './types';

export type PlayerQueueState = {
  current: PlayerTrack | null;
  queue: PlayerTrack[];
  history: PlayerTrack[];
};

export type QueueAction =
  | { type: 'START'; track: PlayerTrack; upcoming?: PlayerTrack[] }
  | { type: 'PLAY_NEXT'; track: PlayerTrack }
  | { type: 'ADVANCE' }
  | { type: 'GO_BACK' }
  | { type: 'REMOVE_FROM_QUEUE'; episodeId: string }
  | { type: 'CLEAR' };

export const initialQueueState: PlayerQueueState = {
  current: null,
  queue: [],
  history: [],
};

export const HISTORY_LIMIT = 20;

function sameTrack(a: PlayerTrack, b: PlayerTrack): boolean {
  return a.episodeId === b.episodeId;
}

function dedupeUpcoming(upcoming: PlayerTrack[] | undefined, current: PlayerTrack): PlayerTrack[] {
  if (!upcoming) {
    return [];
  }
  const seen = new Set<string>([current.episodeId]);
  const result: PlayerTrack[] = [];
  for (const track of upcoming) {
    if (seen.has(track.episodeId)) {
      continue;
    }
    seen.add(track.episodeId);
    result.push(track);
  }
  return result;
}

export function queueReducer(state: PlayerQueueState, action: QueueAction): PlayerQueueState {
  switch (action.type) {
    case 'START': {
      if (state.current && sameTrack(state.current, action.track)) {
        return { ...state, current: action.track };
      }
      const history = state.current
        ? [...state.history, state.current].slice(-HISTORY_LIMIT)
        : state.history;
      return {
        current: action.track,
        queue: dedupeUpcoming(action.upcoming, action.track),
        history,
      };
    }

    case 'PLAY_NEXT': {
      if (!state.current) {
        return { current: action.track, queue: [], history: state.history };
      }
      if (sameTrack(state.current, action.track)) {
        return state;
      }
      const remaining = state.queue.filter((track) => !sameTrack(track, action.track));
      return { ...state, queue: [action.track, ...remaining] };
    }

    case 'ADVANCE': {
      if (state.queue.length === 0) {
        return state;
      }
      const [next, ...rest] = state.queue;
      if (!next) {
        return state;
      }
      const history = state.current
        ? [...state.history, state.current].slice(-HISTORY_LIMIT)
        : state.history;
      return { current: next, queue: rest, history };
    }

    case 'GO_BACK': {
      if (state.history.length === 0) {
        return state;
      }
      const previous = state.history[state.history.length - 1];
      if (!previous) {
        return state;
      }
      const history = state.history.slice(0, -1);
      const queue = state.current
        ? [state.current, ...state.queue.filter((track) => !sameTrack(track, state.current!))]
        : state.queue;
      return { current: previous, queue, history };
    }

    case 'REMOVE_FROM_QUEUE':
      return {
        ...state,
        queue: state.queue.filter((track) => track.episodeId !== action.episodeId),
      };

    case 'CLEAR':
      return initialQueueState;

    default:
      return state;
  }
}

export function hasNextTrack(state: PlayerQueueState): boolean {
  return state.queue.length > 0;
}

export function hasPreviousTrack(state: PlayerQueueState): boolean {
  return state.history.length > 0;
}
