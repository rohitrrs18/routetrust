import { useEffect, useRef, useState } from 'react';

export interface GeoState {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  error: string | null;
  granted: boolean | null;
  timestamp: number | null;
}

export function useGeolocation(active: boolean): GeoState {
  const [state, setState] = useState<GeoState>({
    lat: null, lng: null, accuracy: null, error: null, granted: null, timestamp: null,
  });
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;
    if (!('geolocation' in navigator)) {
      setState((s) => ({ ...s, error: 'Geolocation unsupported by this browser' }));
      return;
    }
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => setState({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        error: null,
        granted: true,
        timestamp: pos.timestamp,
      }),
      (err) => setState((s) => ({ ...s, error: err.message, granted: false })),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
    return () => {
      if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    };
  }, [active]);

  return state;
}