import { pointToSegmentDistanceMeters } from './geo';

export function minDistanceToLineStringMeters(
  pos: [number, number],
  geometry: GeoJSON.LineString
): number {
  if (!geometry?.coordinates?.length) return Infinity;
  const coords = geometry.coordinates as [number, number][];
  let min = Infinity;
  for (let i = 1; i < coords.length; i++) {
    const a: [number, number] = [coords[i - 1][1], coords[i - 1][0]];
    const b: [number, number] = [coords[i][1], coords[i][0]];
    const d = pointToSegmentDistanceMeters(pos, a, b);
    if (d < min) min = d;
  }
  return min;
}

export function isDeviated(
  pos: [number, number],
  geometry: GeoJSON.LineString,
  thresholdMeters = 150
): { deviated: boolean; distance: number } {
  const d = minDistanceToLineStringMeters(pos, geometry);
  return { deviated: d > thresholdMeters, distance: Math.round(d) };
}