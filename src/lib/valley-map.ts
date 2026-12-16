/**
 * Flat projection of the Kandy valley used by the home page illustration.
 * Close to the equator a simple equirectangular projection (longitude scaled
 * by cos(latitude)) is accurate enough for a picture.
 */
export const VALLEY = { north: 7.342, south: 7.258, west: 80.58, east: 80.66 } as const;

const HEIGHT = 1000;
const SCALE = HEIGHT / (VALLEY.north - VALLEY.south); // units per degree of latitude
const LON_FACTOR = Math.cos((7.3 * Math.PI) / 180);

export const VALLEY_WIDTH = Math.round((VALLEY.east - VALLEY.west) * LON_FACTOR * SCALE);
export const VALLEY_HEIGHT = HEIGHT;

export function project([lat, lon]: readonly [number, number]): [number, number] {
  const x = (lon - VALLEY.west) * LON_FACTOR * SCALE;
  const y = (VALLEY.north - lat) * SCALE;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

export function inValley([lat, lon]: readonly [number, number]): boolean {
  return lat <= VALLEY.north && lat >= VALLEY.south && lon >= VALLEY.west && lon <= VALLEY.east;
}

/** SVG path data for a line through the given points. */
export function pathData(points: readonly (readonly [number, number])[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${project(p).join(" ")}`).join("");
}
