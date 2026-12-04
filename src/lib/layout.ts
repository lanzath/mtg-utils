export type CardSize = 'sm' | 'md' | 'lg';

export interface BoardLayout {
  /** Tailwind grid classes for the board container. */
  grid: string;
  /** Per-card classes: row/column spans plus the facing rotation. */
  cells: string[];
  size: CardSize;
}

export const MAX_PLAYERS = 6;
export const MIN_PLAYERS = 1;

interface GridSpec {
  grid: string;
  spans: (string | undefined)[];
  /**
   * Indices of the players sitting across the table, per orientation. The two
   * differ because the grid reflows: six players are 2x3 upright and 3x2 on a
   * wide screen, so a different set of cards ends up on the far side.
   */
  portraitRotated: number[];
  landscapeRotated: number[];
}

/**
 * Arrangements are hand-tuned per player count so an odd player out gets a
 * full-width card instead of leaving a hole in the grid.
 */
const GRIDS: Record<number, GridSpec> = {
  1: {
    grid: 'grid-cols-1 grid-rows-1',
    spans: [undefined],
    portraitRotated: [],
    landscapeRotated: [],
  },
  2: {
    grid: 'grid-cols-1 grid-rows-2 landscape:grid-cols-2 landscape:grid-rows-1',
    spans: [undefined, undefined],
    portraitRotated: [0],
    landscapeRotated: [0],
  },
  3: {
    grid: 'grid-cols-2 grid-rows-2',
    spans: [undefined, undefined, 'col-span-2'],
    portraitRotated: [0, 1],
    landscapeRotated: [0, 1],
  },
  4: {
    grid: 'grid-cols-2 grid-rows-2',
    spans: [undefined, undefined, undefined, undefined],
    portraitRotated: [0, 1],
    landscapeRotated: [0, 1],
  },
  5: {
    grid: 'grid-cols-2 grid-rows-3 landscape:grid-cols-3 landscape:grid-rows-2',
    spans: [
      undefined,
      undefined,
      undefined,
      undefined,
      'col-span-2 landscape:col-span-1',
    ],
    portraitRotated: [0, 1],
    landscapeRotated: [0, 1, 2],
  },
  6: {
    grid: 'grid-cols-2 grid-rows-3 landscape:grid-cols-3 landscape:grid-rows-2',
    spans: [
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ],
    portraitRotated: [0, 1],
    landscapeRotated: [0, 1, 2],
  },
};

function sizeFor(count: number): CardSize {
  if (count <= 2) return 'lg';
  if (count <= 4) return 'md';
  return 'sm';
}

/**
 * Rotation is expressed as classes rather than a boolean so each orientation
 * can disagree without JavaScript having to observe the viewport.
 *
 * Everything is gated behind `pointer-coarse` because facing cards only make
 * sense on a device lying on the table: on a desktop with a mouse there is
 * nobody sitting on the other side of the screen. The classes are spelled out
 * in full since Tailwind scans the source for complete class names.
 */
function rotationClass(
  index: number,
  spec: GridSpec,
  tableMode: boolean,
): string {
  if (!tableMode) return '';

  const portrait = spec.portraitRotated.includes(index);
  const landscape = spec.landscapeRotated.includes(index);

  if (portrait && landscape) return 'pointer-coarse:rotate-180';
  if (portrait) {
    return 'pointer-coarse:rotate-180 pointer-coarse:landscape:rotate-0';
  }
  if (landscape) return 'pointer-coarse:landscape:rotate-180';
  return '';
}

export function boardLayout(count: number, tableMode: boolean): BoardLayout {
  const clamped = Math.min(Math.max(count, MIN_PLAYERS), MAX_PLAYERS);
  const spec = GRIDS[clamped];

  const cells = Array.from({ length: clamped }, (_, index) =>
    [spec.spans[index], rotationClass(index, spec, tableMode)]
      .filter(Boolean)
      .join(' '),
  );

  return { grid: spec.grid, cells, size: sizeFor(clamped) };
}
