/// <reference types="jest" />
import {
  computeCollapsedTop,
  getMiniArtworkSlot,
  MINI_ARTWORK_INSET,
  MINI_ARTWORK_SIZE,
  MINI_CARD_INSET,
  MINI_PLAYER_HEIGHT,
  MINI_PLAYER_GAP,
  MINI_TEXT_INSET,
  TAB_BAR_CONTENT_HEIGHT,
} from '../miniPlayerLayout';

const ARTWORK_SIZE = 280;

describe('getMiniArtworkSlot', () => {
  it('ставить обкладинку 44px у лівий слот картки й не перекриває текст', () => {
    const slot = getMiniArtworkSlot();
    const left = MINI_CARD_INSET + MINI_ARTWORK_INSET;
    const right = left + MINI_ARTWORK_SIZE;
    const textLeft = MINI_CARD_INSET + MINI_TEXT_INSET;

    expect(slot.size).toBe(MINI_ARTWORK_SIZE);
    expect(slot.centerX - slot.size / 2).toBe(left);
    expect(slot.centerX + slot.size / 2).toBe(right);
    expect(right).toBeLessThan(textLeft);

    const top = slot.centerY - slot.size / 2;
    const bottom = slot.centerY + slot.size / 2;
    expect(top).toBeGreaterThanOrEqual(0);
    expect(bottom).toBeLessThanOrEqual(MINI_PLAYER_HEIGHT);
  });

  it('масштабує обкладинку 280px навколо центру слота', () => {
    const slot = getMiniArtworkSlot();
    const left = slot.centerX - ARTWORK_SIZE / 2;
    const top = slot.centerY - ARTWORK_SIZE / 2;
    const scale = slot.size / ARTWORK_SIZE;

    // Після scale навколо центру фрейму 280px обкладинка займає рівно слот 44px.
    const scaledLeft = slot.centerX + (left - slot.centerX) * scale;
    const scaledTop = slot.centerY + (top - slot.centerY) * scale;
    expect(scaledLeft).toBeCloseTo(MINI_CARD_INSET + MINI_ARTWORK_INSET);
    expect(scaledLeft + slot.size).toBeCloseTo(
      MINI_CARD_INSET + MINI_ARTWORK_INSET + MINI_ARTWORK_SIZE,
    );
    expect(scaledTop).toBeCloseTo((MINI_PLAYER_HEIGHT - MINI_ARTWORK_SIZE) / 2);
  });
});

describe('computeCollapsedTop', () => {
  it('піднімає картку над таббаром і відступами', () => {
    expect(computeCollapsedTop(844, 34)).toBe(
      844 - (TAB_BAR_CONTENT_HEIGHT + 34) - MINI_PLAYER_HEIGHT - MINI_PLAYER_GAP,
    );
  });

  it('не опускає картку вище мінімальної межі', () => {
    expect(computeCollapsedTop(200, 0)).toBe(160);
  });
});
