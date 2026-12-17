/// <reference types="jest" />
import {
  FULL_PLAYER_ARTWORK_HIDE_DISTANCE,
  FULL_PLAYER_ARTWORK_MIN_OPACITY,
  FULL_PLAYER_ARTWORK_MIN_SCALE,
  FULL_PLAYER_ARTWORK_TOP_OFFSET,
  FULL_PLAYER_CONTENT_GAP,
  getArtworkScrollOpacity,
  getArtworkScrollProgress,
  getArtworkScrollScale,
  getArtworkScrollShift,
  getFullPlayerArtworkBottom,
  getFullPlayerArtworkTop,
  getFullPlayerContentTop,
  PLAYER_ARTWORK_SIZE,
} from '../fullPlayerLayout';

describe('fullPlayerLayout', () => {
  it('ставить верх винила під шапкою з урахуванням верхнього інсета', () => {
    expect(getFullPlayerArtworkTop(59)).toBe(59 + FULL_PLAYER_ARTWORK_TOP_OFFSET);
    expect(getFullPlayerArtworkTop(0)).toBe(FULL_PLAYER_ARTWORK_TOP_OFFSET);
  });

  it('починає прокручуваний контент нижче за винил, щоб він не заїжджав під пластинку', () => {
    const insetsTop = 59;
    const artworkBottom = getFullPlayerArtworkBottom(insetsTop);
    const contentTop = getFullPlayerContentTop(insetsTop);

    expect(artworkBottom).toBe(getFullPlayerArtworkTop(insetsTop) + PLAYER_ARTWORK_SIZE);
    expect(contentTop).toBe(artworkBottom + FULL_PLAYER_CONTENT_GAP);
    expect(contentTop).toBeGreaterThan(artworkBottom);
  });

  it('зберігає зазор між пластинкою та контентом на будь-якому інсеті', () => {
    for (const insetsTop of [0, 20, 47, 59, 103]) {
      const artworkBottom = getFullPlayerArtworkBottom(insetsTop);
      expect(getFullPlayerContentTop(insetsTop) - artworkBottom).toBe(FULL_PLAYER_CONTENT_GAP);
    }
  });
});

describe('artwork scroll retreat (YouTube Music style)', () => {
  it('не зсуває та не гасить винил без прокрутки', () => {
    const progress = getArtworkScrollProgress(0);
    expect(progress).toBe(0);
    expect(getArtworkScrollShift(progress)).toBeCloseTo(0);
    expect(getArtworkScrollScale(progress)).toBe(1);
    expect(getArtworkScrollOpacity(progress)).toBe(1);
  });

  it('ховає винил у фон після повної дистанції прокрутки, але не прибирає його зовсім', () => {
    const progress = getArtworkScrollProgress(FULL_PLAYER_ARTWORK_HIDE_DISTANCE);
    expect(progress).toBe(1);
    expect(getArtworkScrollOpacity(progress)).toBe(FULL_PLAYER_ARTWORK_MIN_OPACITY);
    expect(getArtworkScrollOpacity(progress)).toBeGreaterThan(0.5);
    expect(getArtworkScrollScale(progress)).toBe(FULL_PLAYER_ARTWORK_MIN_SCALE);
    expect(getArtworkScrollShift(progress)).toBeLessThan(0);
  });

  it('клемпить прогрес за межами дистанції прокрутки', () => {
    expect(getArtworkScrollProgress(-50)).toBe(0);
    expect(getArtworkScrollProgress(FULL_PLAYER_ARTWORK_HIDE_DISTANCE * 2)).toBe(1);
  });

  it('піднімає винил повільніше за контент (паралакс)', () => {
    const scroll = FULL_PLAYER_ARTWORK_HIDE_DISTANCE / 2;
    const progress = getArtworkScrollProgress(scroll);
    expect(Math.abs(getArtworkScrollShift(progress))).toBeLessThan(scroll);
  });

  it('не гасить винил на початку прокрутки й плавно приглушує до мінімуму', () => {
    const early = getArtworkScrollProgress(FULL_PLAYER_ARTWORK_HIDE_DISTANCE * 0.3);
    const late = getArtworkScrollProgress(FULL_PLAYER_ARTWORK_HIDE_DISTANCE * 0.9);
    expect(getArtworkScrollOpacity(early)).toBeGreaterThan(FULL_PLAYER_ARTWORK_MIN_OPACITY);
    expect(getArtworkScrollOpacity(early)).toBeLessThan(1);
    expect(getArtworkScrollOpacity(late)).toBeGreaterThanOrEqual(FULL_PLAYER_ARTWORK_MIN_OPACITY);
    expect(getArtworkScrollOpacity(late)).toBeLessThan(getArtworkScrollOpacity(early));
  });
});
