import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { RouteCandidate } from '../types';

type RouteMapProps = {
  origin: [number, number] | null;
  destination: [number, number] | null;
  routes: RouteCandidate[];
  selectedIndex?: number;
  live?: { lat: number; lng: number } | null;
  height?: string;
  showTraffic?: boolean;
  autoFit?: boolean;
  fitKey?: number;
};

function FitBounds({
  points,
  trigger,
}: {
  points: L.LatLngExpression[];
  trigger: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
  }, [trigger, points.length, map]);

  return null;
}

export function RouteMap({
  origin,
  destination,
  routes = [],
  selectedIndex,
  live = null,
  height = '480px',
  showTraffic = false,
  autoFit = true,
  fitKey = 0,
}: RouteMapProps) {
  // Collect every point from origin, destination, live location, and ALL routes
  const fitPoints = useMemo<L.LatLngExpression[]>(() => {
    const pts: L.LatLngExpression[] = [];
    if (origin) pts.push(origin);
    if (destination) pts.push(destination);
    if (live) pts.push([live.lat, live.lng]);

    for (const r of routes) {
      const coords = r.geometry?.coordinates ?? [];
      for (const [lng, lat] of coords) {
        pts.push([lat, lng]);
      }
    }
    return pts;
  }, [origin, destination, live, routes]);

  return (
    <div style={{ height }} className="w-full">
      <MapContainer
        center={origin ?? [20, 0]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Traffic layer overlay (optional) */}
        {showTraffic && (
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            opacity={0}
          />
        )}

        {/* Render ALL routes, emphasize selected */}
        {routes.map((r, i) => {
          const positions = (r.geometry?.coordinates ?? []).map(
            ([lng, lat]) => [lat, lng] as [number, number]
          );
          if (!positions.length) return null;

          const isSelected = selectedIndex == null || selectedIndex === i;
          return (
            <Polyline
              key={i}
              positions={positions}
              pathOptions={{
                color: '#000000',
                weight: isSelected ? 6 : 3,
                opacity: isSelected ? 0.95 : 0.35,
              }}
            />
          );
        })}

        {origin && <Marker position={origin} />}
        {destination && <Marker position={destination} />}
        {live && <Marker position={[live.lat, live.lng]} />}

        {autoFit && fitPoints.length > 0 && (
          <FitBounds points={fitPoints} trigger={fitKey} />
        )}
      </MapContainer>
    </div>
  );
}