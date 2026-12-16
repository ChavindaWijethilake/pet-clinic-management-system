/** Geographic helpers. */

export type LatLon = [number, number];

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in metres between two points (haversine formula). */
export function haversineMetres(a: LatLon, b: LatLon): number {
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Area covered by the prepared road network (Kandy and Katugastota). */
export const ROUTING_BOUNDS = { south: 7.25, west: 80.58, north: 7.36, east: 80.66 } as const;

export function withinRoutingArea([lat, lon]: LatLon): boolean {
  const b = ROUTING_BOUNDS;
  return lat >= b.south && lat <= b.north && lon >= b.west && lon <= b.east;
}
