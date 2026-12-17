import { useEffect, useRef, useState } from 'react';
import { isDeviated } from '../utils/deviation';
import { addEvent, logEmergency } from '../services/journeyService';
import { useAuth } from './useAuth';

export function useDeviation(
  journeyId: string | null,
  geometry: GeoJSON.LineString | undefined,
  pos: { lat: number | null; lng: number | null },
  enabled: boolean
) {
  const { profile } = useAuth();
  const [deviated, setDeviated] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const lastLogged = useRef<number>(0);
  const persistentSince = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled || !journeyId || !geometry || pos.lat == null || pos.lng == null) return;
    const res = isDeviated([pos.lat, pos.lng], geometry, 150);
    setDistance(res.distance);

    if (res.deviated) {
      if (persistentSince.current == null) persistentSince.current = Date.now();
      const sustained = Date.now() - persistentSince.current;
      if (sustained >= 30_000) {
        setDeviated(true);
        const now = Date.now();
        if (now - lastLogged.current > 60_000) {
          lastLogged.current = now;
          addEvent(journeyId, 'deviation', { distance_m: res.distance, lat: pos.lat, lng: pos.lng });
          if (profile?.id) {
            logEmergency({
              user_id: profile.id,
              journey_id: journeyId,
              kind: 'deviation',
              notes: `Off agreed route by ${res.distance}m`,
              lat: pos.lat, lng: pos.lng,
            });
          }
        }
      }
    } else {
      persistentSince.current = null;
      setDeviated(false);
    }
  }, [journeyId, geometry, pos.lat, pos.lng, enabled, profile?.id]);

  return { deviated, distance };
}