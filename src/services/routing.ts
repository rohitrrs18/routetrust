import type { RouteCandidate } from '../types';
import { haversineKm } from '../utils/geo';

export async function fetchRoutes(
  origin: [number, number], // [lat, lng]
  destination: [number, number]
): Promise<RouteCandidate[]> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${origin[1]},${origin[0]};${destination[1]},${destination[0]}` +
    `?overview=full&geometries=geojson&alternatives=true`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OSRM ${res.status}`);
    const data = await res.json();
    if (!data?.routes?.length) throw new Error('No routes');
    return data.routes.map((r: any) => ({
      distanceKm: +(r.distance / 1000).toFixed(2),
      durationMinutes: Math.max(1, Math.round(r.duration / 60)),
      geometry: r.geometry as GeoJSON.LineString,
      dataSource: 'osrm_demo' as const,
      disclaimer: 'Estimated via OSRM public demo server. Not live traffic.',
    }));
  } catch (err) {
    const straight = haversineKm(origin, destination);
    const distanceKm = +(straight * 1.3).toFixed(2);
    const durationMinutes = Math.max(2, Math.round((distanceKm / 30) * 60));
    return [
      {
        distanceKm,
        durationMinutes,
        geometry: {
          type: 'LineString',
          coordinates: [
            [origin[1], origin[0]],
            [destination[1], destination[0]],
          ],
        },
        dataSource: 'manual_fallback',
        disclaimer: `Routing service unavailable (${(err as Error).message}). Estimate uses straight-line × 1.3.`,
      },
    ];
  }
}