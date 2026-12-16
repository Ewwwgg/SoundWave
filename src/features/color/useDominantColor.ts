import { useEffect, useState } from 'react';
import { extractDominantColor } from './dominantColor';

export function useDominantColor(coverUrl: string | undefined, fallback: string): string {
  const [color, setColor] = useState(fallback);

  useEffect(() => {
    let active = true;
    setColor(fallback);
    if (!coverUrl) {
      return () => {
        active = false;
      };
    }
    void extractDominantColor(coverUrl)
      .then((hex) => {
        if (active && hex) {
          setColor(hex);
        }
      })
      .catch((error: unknown) => {
        console.warn('Помилка визначення кольору обкладинки', error);
      });
    return () => {
      active = false;
    };
  }, [coverUrl, fallback]);

  return color;
}
