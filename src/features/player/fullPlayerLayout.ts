/** Размер обложки-винила в развёрнутом плеере. */
export const PLAYER_ARTWORK_SIZE = 280;
/** Отступ верхнего края обложки от верхнего безопасного отступа (insets.top). */
export const FULL_PLAYER_ARTWORK_TOP_OFFSET = 62;
/** Зазор между нижним краем обложки и началом прокручиваемого контента. */
export const FULL_PLAYER_CONTENT_GAP = 30;
/** Оценка высоты шапки развёрнутого плеера без верхнего инсета (ручка + кнопка). */
export const FULL_PLAYER_HEADER_HEIGHT = 66;

export function getFullPlayerArtworkTop(insetsTop: number): number {
  return insetsTop + FULL_PLAYER_ARTWORK_TOP_OFFSET;
}

export function getFullPlayerArtworkBottom(insetsTop: number): number {
  return getFullPlayerArtworkTop(insetsTop) + PLAYER_ARTWORK_SIZE;
}

/**
 * Верхняя граница области прокрутки в развёрнутом плеере: контент начинается
 * ниже винила, поэтому при скролле обрезается по этой границе и не заезжает
 * под пластинку (винил нарисован абсолютно поверх листа).
 */
export function getFullPlayerContentTop(insetsTop: number): number {
  return getFullPlayerArtworkBottom(insetsTop) + FULL_PLAYER_CONTENT_GAP;
}

/** Дистанция прокрутки, на которой винил полностью «уходит на задний план». */
export const FULL_PLAYER_ARTWORK_HIDE_DISTANCE = 120;
/** Доля параллакса: винил поднимается медленнее контента (как в YouTube Music). */
export const FULL_PLAYER_ARTWORK_PARALLAX_RATIO = 0.33;
/** Минимальный масштаб винила в конце прокрутки. */
export const FULL_PLAYER_ARTWORK_MIN_SCALE = 0.72;
/** Последняя доля дистанции, на которой винил растворяется в фоне. */
export const FULL_PLAYER_ARTWORK_FADE_PORTION = 0.4;

/** Прогресс «ухода» винила в фон: 0 — на месте, 1 — полностью скрыт. */
export function getArtworkScrollProgress(scrollY: number): number {
  'worklet';
  return Math.min(1, Math.max(0, scrollY / FULL_PLAYER_ARTWORK_HIDE_DISTANCE));
}

/** Сдвиг вверх по мере прокрутки: медленнее контента, поэтому винил отстаёт. */
export function getArtworkScrollShift(progress: number): number {
  'worklet';
  return -progress * FULL_PLAYER_ARTWORK_HIDE_DISTANCE * FULL_PLAYER_ARTWORK_PARALLAX_RATIO;
}

export function getArtworkScrollScale(progress: number): number {
  'worklet';
  return 1 - progress * (1 - FULL_PLAYER_ARTWORK_MIN_SCALE);
}

/** Винил гаснет только на последней части дистанции, сначала остаётся видимым. */
export function getArtworkScrollOpacity(progress: number): number {
  'worklet';
  const visibleUntil = 1 - FULL_PLAYER_ARTWORK_FADE_PORTION;
  if (progress <= visibleUntil) {
    return 1;
  }
  return Math.min(1, Math.max(0, (1 - progress) / FULL_PLAYER_ARTWORK_FADE_PORTION));
}
