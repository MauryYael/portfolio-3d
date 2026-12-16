import type { Bubble } from '../types/bubble';

export interface OrbPosition {
  x: number;
  y: number;
}

export const ORB_SIZE: Record<Bubble['size'], number> = { xl: 11, lg: 8.4, md: 6.8, sm: 5.4 };

const ARCS: Record<number, [number, number][]> = {
  1: [[15, 52]],
  2: [
    [17, 36],
    [12.5, 68],
  ],
  3: [
    [19, 28],
    [9.5, 52],
    [19, 76],
  ],
};

function leftPositions(count: number): [number, number][] {
  if (count in ARCS) return ARCS[count];
  return Array.from({ length: count }, (_, k): [number, number] => [
    k % 2 === 0 ? 20 : 8.5,
    20 + (60 / (count - 1)) * k,
  ]);
}

export function getOrbPositions(bubbles: Bubble[]): OrbPosition[] {
  const leftCount = bubbles.filter((bubble) => bubble.side === 'left').length;
  const rightCount = bubbles.length - leftCount;
  const left = leftPositions(leftCount);
  const right = leftPositions(rightCount);
  let leftIndex = 0;
  let rightIndex = 0;

  return bubbles.map((bubble) => {
    if (bubble.side === 'left') {
      const [x, y] = left[leftIndex++];
      return { x, y };
    }
    const [x, y] = right[rightIndex++];
    return { x: 100 - x, y };
  });
}
