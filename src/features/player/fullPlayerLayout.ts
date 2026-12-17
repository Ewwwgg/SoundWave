/** Размер обложки-винила в развёрнутом плеере. */
export const PLAYER_ARTWORK_SIZE = 280;
/** Отступ верхнего края обложки от верхнего безопасного отступа (insets.top). */
export const FULL_PLAYER_ARTWORK_TOP_OFFSET = 62;
/** Зазор между нижним краем обложки и началом прокручиваемого контента. */
export const FULL_PLAYER_CONTENT_GAP = 30;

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
