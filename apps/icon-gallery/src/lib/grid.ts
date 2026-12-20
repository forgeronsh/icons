// The grid of icons: its sizes, and how the arrow keys walk it.

/** The drawing's size in a tile, in px: multiples of the 12-pixel grid, so every pixel lands whole. */
export const TILE_SIZES = { s: 24, m: 36, l: 48 } as const;
export type TileSize = keyof typeof TILE_SIZES;

/** How many tiles a row of a CSS grid holds, from its computed columns. */
export function columnCount(template: string): number {
  const count = template.split(" ").filter((part) => part.trim() !== "").length;
  return Math.max(1, count);
}

/**
 * How far an arrow key moves the focus among the tiles: one for left and right, a row for up and
 * down; 0 for any other key.
 */
export function keyStep(key: string, columns: number): number {
  switch (key) {
    case "ArrowRight":
      return 1;
    case "ArrowLeft":
      return -1;
    case "ArrowDown":
      return columns;
    case "ArrowUp":
      return -columns;
    default:
      return 0;
  }
}

/** `keyStep` for the grid on screen. */
export function gridStep(key: string, grid: HTMLElement): number {
  return keyStep(key, columnCount(getComputedStyle(grid).gridTemplateColumns));
}
