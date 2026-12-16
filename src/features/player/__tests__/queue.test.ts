/// <reference types="jest" />
import {
  HISTORY_LIMIT,
  hasNextTrack,
  hasPreviousTrack,
  initialQueueState,
  queueReducer,
} from '../queue';
import type { PlayerTrack } from '../types';

function makeTrack(id: string): PlayerTrack {
  return {
    episodeId: id,
    showId: `show-${id}`,
    title: `Випуск ${id}`,
    showTitle: `Шоу ${id}`,
    author: `Автор ${id}`,
    coverUrl: `https://example.com/${id}.jpg`,
    audioUrl: `https://example.com/${id}.mp3`,
    durationSeconds: 300,
    description: `Опис ${id}`,
  };
}

const trackA = makeTrack('a');
const trackB = makeTrack('b');
const trackC = makeTrack('c');
const trackD = makeTrack('d');

describe('queueReducer', () => {
  it('починає з порожнього стану', () => {
    expect(initialQueueState).toEqual({ current: null, queue: [], history: [] });
    expect(hasNextTrack(initialQueueState)).toBe(false);
    expect(hasPreviousTrack(initialQueueState)).toBe(false);
  });

  it('START встановлює поточний трек і чергу без дублікатів', () => {
    const state = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackA, trackB, trackC, trackB],
    });

    expect(state.current).toEqual(trackA);
    expect(state.queue).toEqual([trackB, trackC]);
    expect(state.history).toEqual([]);
    expect(hasNextTrack(state)).toBe(true);
    expect(hasPreviousTrack(state)).toBe(false);
  });

  it('START нового трека зберігає попередній в історії', () => {
    const first = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB],
    });
    const second = queueReducer(first, {
      type: 'START',
      track: trackC,
      upcoming: [trackD],
    });

    expect(second.current).toEqual(trackC);
    expect(second.queue).toEqual([trackD]);
    expect(second.history).toEqual([trackA]);
    expect(hasPreviousTrack(second)).toBe(true);
  });

  it('START того самого трека не скидає чергу та історію', () => {
    const state = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB],
    });
    const next = queueReducer(state, { type: 'START', track: trackA, upcoming: [trackC] });

    expect(next.current).toEqual(trackA);
    expect(next.queue).toEqual([trackB]);
    expect(next.history).toEqual([]);
  });

  it('історія обмежена HISTORY_LIMIT', () => {
    let state = initialQueueState;
    for (let i = 0; i < HISTORY_LIMIT + 5; i += 1) {
      state = queueReducer(state, { type: 'START', track: makeTrack(`t${i}`) });
    }
    expect(state.history).toHaveLength(HISTORY_LIMIT);
    expect(state.history[0]?.episodeId).toBe('t4');
    expect(state.history[HISTORY_LIMIT - 1]?.episodeId).toBe(`t${HISTORY_LIMIT + 3}`);
  });

  it('PLAY_NEXT додає трек наступним і переносить існуючий на початок', () => {
    const state = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB, trackC],
    });
    const withD = queueReducer(state, { type: 'PLAY_NEXT', track: trackD });
    expect(withD.queue).toEqual([trackD, trackB, trackC]);

    const movedB = queueReducer(withD, { type: 'PLAY_NEXT', track: trackB });
    expect(movedB.queue).toEqual([trackB, trackD, trackC]);
  });

  it('PLAY_NEXT ігнорує поточний трек', () => {
    const state = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB],
    });
    expect(queueReducer(state, { type: 'PLAY_NEXT', track: trackA })).toBe(state);
  });

  it('PLAY_NEXT без активного трека запускає трек', () => {
    const state = queueReducer(initialQueueState, { type: 'PLAY_NEXT', track: trackA });
    expect(state.current).toEqual(trackA);
    expect(state.queue).toEqual([]);
  });

  it('ADVANCE перемикає на наступний трек і зберігає історію', () => {
    const state = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB, trackC],
    });
    const advanced = queueReducer(state, { type: 'ADVANCE' });

    expect(advanced.current).toEqual(trackB);
    expect(advanced.queue).toEqual([trackC]);
    expect(advanced.history).toEqual([trackA]);
  });

  it('ADVANCE з порожньою чергою нічого не змінює', () => {
    const state = queueReducer(initialQueueState, { type: 'START', track: trackA });
    expect(queueReducer(state, { type: 'ADVANCE' })).toBe(state);
  });

  it('GO_BACK повертає попередній трек і ставить поточний у початок черги', () => {
    const started = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB, trackC],
    });
    const advanced = queueReducer(started, { type: 'ADVANCE' });
    const back = queueReducer(advanced, { type: 'GO_BACK' });

    expect(back.current).toEqual(trackA);
    expect(back.queue).toEqual([trackB, trackC]);
    expect(back.history).toEqual([]);
  });

  it('GO_BACK з порожньою історією нічого не змінює', () => {
    const state = queueReducer(initialQueueState, { type: 'START', track: trackA });
    expect(queueReducer(state, { type: 'GO_BACK' })).toBe(state);
  });

  it('REMOVE_FROM_QUEUE прибирає лише вказаний епізод', () => {
    const state = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB, trackC, trackD],
    });
    const next = queueReducer(state, { type: 'REMOVE_FROM_QUEUE', episodeId: 'c' });
    expect(next.queue).toEqual([trackB, trackD]);
    expect(next.current).toEqual(trackA);
  });

  it('CLEAR повертає початковий стан', () => {
    const state = queueReducer(initialQueueState, {
      type: 'START',
      track: trackA,
      upcoming: [trackB],
    });
    expect(queueReducer(state, { type: 'CLEAR' })).toEqual(initialQueueState);
  });
});
