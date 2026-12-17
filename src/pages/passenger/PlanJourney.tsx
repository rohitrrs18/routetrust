import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { geocode, type GeocodeResult } from '../../services/geocoding';
import { fetchRoutes } from '../../services/routing';
import { computeFare } from '../../utils/fare';
import { RouteMap } from '../../components/RouteMap';
import { RouteCard } from '../../components/RouteCard';
import { Spinner } from '../../components/Spinner';
import type { RouteCandidate } from '../../types';
import {
  Search, MapPin, ArrowRight, Flag, AlertCircle, Crosshair,
  TrafficCone, Maximize2, Route as RouteIcon, Check,
} from 'lucide-react';

interface Stop {
  label: string;
  lat: number;
  lng: number;
}

export default function PlanJourney() {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState<Stop | null>(null);
  const [destination, setDestination] = useState<Stop | null>(null);
  const [routes, setRoutes] = useState<RouteCandidate[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showTraffic, setShowTraffic] = useState(true);
  const [fitKey, setFitKey] = useState(0);

  const chosen = selected != null ? routes[selected] : null;

  async function compute() {
    if (!origin || !destination) {
      setErr('Pick both a pickup and a destination');
      return;
    }
    setErr(null);
    setLoading(true);
    setRoutes([]);
    setSelected(null);
    try {
      const r = await fetchRoutes([origin.lat, origin.lng], [destination.lat, destination.lng]);
      setRoutes(r);
      setSelected(0);
      setFitKey((k) => k + 1);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function continueNext() {
    if (selected == null || !origin || !destination) return;
    const route = routes[selected];
    sessionStorage.setItem(
      'routetrust:plan',
      JSON.stringify({
        origin,
        destination,
        route,
        fare: computeFare(route.distanceKm, route.durationMinutes),
      })
    );
    navigate('/app/select-driver');
  }

  const hasBoth = !!origin && !!destination;

  const steps = useMemo(
    () => [
      { label: 'Pickup', done: !!origin },
      { label: 'Destination', done: !!destination },
      { label: 'Route', done: selected != null },
    ],
    [origin, destination, selected]
  );

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
              <RouteIcon size={12} />
              Route planner
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Plan your journey</h1>
            <p className="text-black/55 text-sm mt-1.5">
              Enter pickup and destination. We'll estimate alternatives and show them on the map.
            </p>
          </div>

          {/* Stepper */}
          <ol className="flex items-center gap-2 text-xs">
            {steps.map((s, i) => (
              <li key={s.label} className="flex items-center gap-2">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                    s.done ? 'bg-black text-white' : 'bg-black/[0.06] text-black/50'
                  }`}
                >
                  {s.done ? <Check size={12} /> : i + 1}
                </span>
                <span className={s.done ? 'text-black font-medium' : 'text-black/50'}>
                  {s.label}
                </span>
                {i < steps.length - 1 && <span className="w-6 h-px bg-black/15" />}
              </li>
            ))}
          </ol>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left: inputs + routes */}
          <div className="lg:col-span-2 space-y-4">
            <StopInput
              label="Pickup"
              value={origin}
              onChange={(v) => {
                setOrigin(v);
                setRoutes([]);
                setSelected(null);
              }}
              icon={<MapPin size={15} />}
              onFit={() => setFitKey((k) => k + 1)}
            />
            <StopInput
              label="Destination"
              value={destination}
              onChange={(v) => {
                setDestination(v);
                setRoutes([]);
                setSelected(null);
              }}
              icon={<Flag size={15} />}
              onFit={() => setFitKey((k) => k + 1)}
            />

            <button
              onClick={compute}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-black text-white font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors"
            >
              {loading ? <Spinner label="Calculating routes…" /> : 'Find routes'}
              {!loading && <Search size={16} />}
            </button>

            {err && (
              <div className="flex items-start gap-2 rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{err}</span>
              </div>
            )}

            {routes.length > 0 && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">Choose a route</div>
                  <span className="text-xs text-black/50">
                    {routes.length === 1
                      ? '1 route found'
                      : `${routes.length} routes found`}
                  </span>
                </div>

                {routes.map((r, i) => (
                  <div key={i} className="relative">
                    <RouteCard
                      index={i}
                      route={r}
                      fare={computeFare(r.distanceKm, r.durationMinutes)}
                      selected={selected === i}
                      onSelect={() => setSelected(i)}
                    />
                  </div>
                ))}

                <button
                  onClick={continueNext}
                  disabled={selected == null}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-black text-white font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors"
                >
                  Continue to driver selection
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Right: map + controls */}
          <div className="lg:col-span-3">
            <div className="relative rounded-2xl border border-black/10 bg-white shadow-sm overflow-hidden">
              <RouteMap
                origin={origin ? [origin.lat, origin.lng] : null}
                destination={destination ? [destination.lat, destination.lng] : null}
                routes={routes}
                selectedIndex={selected ?? undefined}
                height="560px"
                showTraffic={showTraffic}
                autoFit={hasBoth}
                fitKey={fitKey}
              />

              {/* Floating controls */}
              <div className="absolute top-3 right-3 flex flex-col gap-2">
                <button
                  onClick={() => setShowTraffic((v) => !v)}
                  title="Toggle traffic layer"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors shadow-sm ${
                    showTraffic
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-black border-black/15 hover:bg-black/[0.04]'
                  }`}
                >
                  <TrafficCone size={14} />
                  Traffic {showTraffic ? 'on' : 'off'}
                </button>
                <button
                  onClick={() => setFitKey((k) => k + 1)}
                  title="Zoom to fit all routes"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-black border border-black/15 hover:bg-black/[0.04] transition-colors shadow-sm"
                >
                  <Maximize2 size={14} /> Fit routes
                </button>
              </div>

              {/* Legend */}
              <div className="absolute bottom-3 left-3 rounded-lg bg-white/95 backdrop-blur border border-black/10 px-3 py-2 text-[11px] shadow-sm">
                <div className="font-semibold text-black/70 mb-1.5">Legend</div>
                <ul className="space-y-1 text-black/60">
                  <li className="flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-black rounded" /> Selected route
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-black/30 rounded" /> Alternatives
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full bg-black" /> Pickup
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full border-2 border-black bg-white" /> Destination
                  </li>
                </ul>
              </div>

              {/* Empty-state hint */}
              {!hasBoth && routes.length === 0 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-16 flex justify-center">
                  <div className="rounded-full bg-black text-white text-xs font-medium px-4 py-2 shadow-lg">
                    Set pickup and destination to zoom and view traffic
                  </div>
                </div>
              )}
            </div>

            {/* Summary under map */}
            {chosen && origin && destination && (
              <div className="mt-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs uppercase tracking-wide text-black/45 mb-1">Selected route</div>
                    <div className="text-sm font-semibold truncate">
                      {origin.label} <ArrowRight size={13} className="inline mx-0.5" /> {destination.label}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold">
                      {computeFare(chosen.distanceKm, chosen.durationMinutes).total}{' '}
                      <span className="text-xs font-medium text-black/50">
                        {computeFare(chosen.distanceKm, chosen.durationMinutes).currency}
                      </span>
                    </div>
                    <div className="text-xs text-black/50">
                      {chosen.distanceKm.toFixed(1)} km · {Math.round(chosen.durationMinutes)} min
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StopInput({
  label,
  value,
  onChange,
  icon,
  onFit,
}: {
  label: string;
  value: Stop | null;
  onChange: (v: Stop | null) => void;
  icon: React.ReactNode;
  onFit?: () => void;
}) {
  const [query, setQuery] = useState(value?.label ?? '');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');

  async function search() {
    if (query.trim().length < 3) return;
    setBusy(true);
    try {
      setResults(await geocode(query));
    } catch {
      setResults([]);
    } finally {
      setBusy(false);
    }
  }

  function pick(r: GeocodeResult) {
    onChange({ label: r.label, lat: r.lat, lng: r.lng });
    setQuery(r.label);
    setResults([]);
    onFit?.();
  }

  function manualSave() {
    const la = parseFloat(lat);
    const ln = parseFloat(lng);
    if (Number.isFinite(la) && Number.isFinite(ln)) {
      onChange({
        label: query || `${la.toFixed(4)}, ${ln.toFixed(4)}`,
        lat: la,
        lng: ln,
      });
      setManualMode(false);
      setResults([]);
      onFit?.();
    }
  }

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
            {icon}
          </span>
          {label}
        </div>
        {value && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-black/60">
            <Check size={12} /> Set
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              search();
            }
          }}
          placeholder="Search address or place"
          className="flex-1 rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
        />
        <button
          onClick={search}
          disabled={busy}
          className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-black text-white hover:bg-black/85 disabled:opacity-60 transition-colors"
        >
          {busy ? <Spinner label="" /> : <Search size={16} />}
        </button>
      </div>

      {value && (
        <div className="mt-3 flex items-start gap-2 text-xs px-3 py-2 rounded-xl bg-black/[0.04] ring-1 ring-black/10">
          <Crosshair size={13} className="mt-0.5 shrink-0" />
          <span className="leading-snug">
            <span className="font-semibold">Selected:</span> {value.label}{' '}
            <span className="text-black/50">
              ({value.lat.toFixed(4)}, {value.lng.toFixed(4)})
            </span>
          </span>
        </div>
      )}

      {results.length > 0 && (
        <ul className="mt-3 rounded-xl border border-black/10 bg-white overflow-hidden text-sm divide-y divide-black/5 shadow-md">
          {results.map((r, i) => (
            <li key={i}>
              <button
                className="w-full text-left px-3.5 py-2.5 hover:bg-black/[0.04] transition-colors flex items-start gap-2"
                onClick={() => pick(r)}
              >
                <MapPin size={14} className="text-black/60 mt-0.5 shrink-0" />
                <span className="leading-snug">{r.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={() => setManualMode((v) => !v)}
        className="text-xs text-black/55 hover:text-black mt-3 underline underline-offset-2 transition-colors"
      >
        {manualMode ? 'Hide manual entry' : 'Enter coordinates manually'}
      </button>

      {manualMode && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <input
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder="Latitude"
            className="rounded-xl border border-black/15 bg-white px-3 py-2 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10"
          />
          <input
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            placeholder="Longitude"
            className="rounded-xl border border-black/15 bg-white px-3 py-2 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10"
          />
          <button
            onClick={manualSave}
            className="col-span-2 py-2 rounded-xl bg-black text-white text-sm font-medium hover:bg-black/85 transition-colors"
          >
            Use these coordinates
          </button>
        </div>
      )}
    </div>
  );
}