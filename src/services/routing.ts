import type { RouteCandidate } from '../types';
import { haversineKm } from '../utils/geo';

async function queryOsrm(coords: [number, number][]): Promise<RouteCandidate[]> {
  const path = coords.map(([lat, lng]) => `${lng},${lat}`).join(';');
  const url =
    `https://router.project-osrm.org/route/v1/driving/${path}` +
    `?overview=full&geometries=geojson&alternatives=true&continue_straight=false`;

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
}

export async function fetchRoutes(
  origin: [number, number], // [lat, lng]
  destination: [number, number]
): Promise<RouteCandidate[]> {
  try {
    let routes = await queryOsrm([origin, destination]);

    // If OSRM returns only one route (common on single-corridor pairs like BKC -> Nerul),
    // ask OSRM for routes through nearby intermediate corridors.
    if (routes.length < 2) {
      const midLat = (origin[0] + destination[0]) / 2;
      const midLng = (origin[1] + destination[1]) / 2;
      const dLat = destination[0] - origin[0];
      const dLng = destination[1] - origin[1];
      const offset = 0.08;

      const waypoints: [number, number][] = [
        [midLat - dLng * offset, midLng + dLat * offset],
        [midLat + dLng * offset, midLng - dLat * offset],
        [midLat + 0.06, midLng + 0.06],
        [midLat - 0.06, midLng - 0.06],
      ];

      for (const via of waypoints) {
        if (routes.length >= 3) break;
        try {
          const alt = await queryOsrm([origin, via, destination]);
          const candidate = alt[0];
          if (
            candidate &&
            !routes.some(
              (r) =>
                Math.abs(r.distanceKm - candidate.distanceKm) < 0.8 &&
                Math.abs(r.durationMinutes - candidate.durationMinutes) < 2
            )
          ) {
            routes = [...routes, candidate];
          }
        } catch {
          // ignore individual waypoint failure
        }
      }
    }

    return routes;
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