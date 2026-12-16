export const TAB_BAR_CONTENT_HEIGHT = 58;
export const MINI_PLAYER_HEIGHT = 64;
export const MINI_PLAYER_GAP = 8;

/** Отступ карточки мини-плеера от левого и правого краёв экрана. */
export const MINI_CARD_INSET = 12;
/** Отступ обложки от левого края карточки. */
export const MINI_ARTWORK_INSET = 10;
/** Размер обложки в свёрнутом мини-плеере (слот 44px). */
export const MINI_ARTWORK_SIZE = 44;
/** Левый внутренний отступ текста внутри карточки: обложка и отступы вокруг неё. */
export const MINI_TEXT_INSET = MINI_ARTWORK_INSET + MINI_ARTWORK_SIZE + MINI_ARTWORK_INSET;

export type MiniArtworkSlot = {
  /** Центр слота обложки относительно левого края листа PlayerSheet. */
  centerX: number;
  /** Центр слота обложки по вертикали относительно верха карточки. */
  centerY: number;
  size: number;
};

export function getMiniArtworkSlot(): MiniArtworkSlot {
  return {
    centerX: MINI_CARD_INSET + MINI_ARTWORK_INSET + MINI_ARTWORK_SIZE / 2,
    centerY: MINI_PLAYER_HEIGHT / 2,
    size: MINI_ARTWORK_SIZE,
  };
}

export function computeCollapsedTop(windowHeight: number, bottomInset: number): number {
  return Math.max(
    160,
    windowHeight - (TAB_BAR_CONTENT_HEIGHT + bottomInset) - MINI_PLAYER_HEIGHT - MINI_PLAYER_GAP,
  );
}
