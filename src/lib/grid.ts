/**
 * Ширина элемента сетки, чтобы `columns` колонок с промежутками `gap`
 * занимали контейнер целиком (одинаковые левый и правый отступы).
 */
export function computeGridItemWidth(
  containerWidth: number,
  columns: number,
  gap: number,
): number {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0 || columns <= 0) {
    return 0;
  }
  const totalGap = gap * Math.max(0, columns - 1);
  return Math.max(0, (containerWidth - totalGap) / columns);
}
