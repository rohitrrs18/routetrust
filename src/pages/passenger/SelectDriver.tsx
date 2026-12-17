import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listDrivers, type DriverWithDetails } from '../../services/driverService';
import { DriverCard } from '../../components/DriverCard';
import { Spinner } from '../../components/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { createJourney } from '../../services/journeyService';
import { computeFare } from '../../utils/fare';
import {
  ArrowRight, MapPin, Flag, Route as RouteIcon, Clock, Users,
  AlertCircle, UserCheck, IndianRupee,
} from 'lucide-react';

interface PlanData {
  origin: { label: string; lat: number; lng: number };
  destination: { label: string; lat: number; lng: number };
  route: {
    distanceKm: number;
    durationMinutes: number;
    geometry: GeoJSON.LineString;
    dataSource: string;
    disclaimer: string;
  };
}

export default function SelectDriver() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [drivers, setDrivers] = useState<DriverWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const plan: PlanData | null = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('routetrust:plan') || 'null');
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    listDrivers()
      .then(setDrivers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function sendRequest() {
    if (!plan || !selected || !profile?.id) return;
    setErr(null);
    setSubmitting(true);
    try {
      const fare = computeFare(plan.route.distanceKm, plan.route.durationMinutes);
      const journey = await createJourney({
        passenger_id: profile.id,
        driver_id: selected,
        pickup_address: plan.origin.label,
        pickup_lat: plan.origin.lat,
        pickup_lng: plan.origin.lng,
        destination_address: plan.destination.label,
        destination_lat: plan.destination.lat,
        destination_lng: plan.destination.lng,
        proposed_distance_km: plan.route.distanceKm,
        proposed_duration_min: plan.route.durationMinutes,
        proposed_fare_total: fare.total,
        proposed_route_geometry: plan.route.geometry,
        proposed_data_source: plan.route.dataSource,
      });
      navigate(`/app/agreement/${journey.id}`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-black/10 bg-white p-8 text-center shadow-sm">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-4">
            <MapPin size={20} />
          </div>
          <h2 className="text-lg font-bold">No journey plan found</h2>
          <p className="text-sm text-black/55 mt-1">
            Start by choosing your pickup and destination.
          </p>
          <button
            onClick={() => navigate('/app/plan')}
            className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-black text-white font-semibold hover:bg-black/85 transition-colors"
          >
            Plan a journey <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const fare = computeFare(plan.route.distanceKm, plan.route.durationMinutes);

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
            <Users size={12} />
            Step 2 · Driver selection
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Select a driver</h1>
          <p className="text-black/55 text-sm mt-1.5">
            Choose from opted-in drivers. You'll confirm the route and fare together.
          </p>
        </div>

        {/* Trip summary */}
        <div className="rounded-2xl border border-black/10 bg-white p-4 sm:p-5 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MapPin size={14} className="text-black/50 shrink-0" />
                <span className="truncate">{plan.origin.label}</span>
                <ArrowRight size={14} className="text-black/40 shrink-0" />
                <Flag size={14} className="text-black/50 shrink-0" />
                <span className="truncate">{plan.destination.label}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-black/55 mt-2">
                <span className="inline-flex items-center gap-1">
                  <RouteIcon size={12} /> {plan.route.distanceKm} km
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} /> {plan.route.durationMinutes} min
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-black">
                  <IndianRupee size={12} /> {fare.total.toFixed(0)}
                  <span className="font-normal text-black/50">estimate</span>
                </span>
              </div>
            </div>

            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-black text-white">
              {plan.route.dataSource === 'osrm_demo' ? 'OSRM estimate' : 'Manual estimate'}
            </span>
          </div>
        </div>

        {/* Driver list */}
        {loading ? (
          <div className="rounded-2xl border border-black/10 bg-white p-10 flex items-center justify-center">
            <Spinner label="Finding opted-in drivers…" />
          </div>
        ) : drivers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/20 bg-white p-10 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-4">
              <Users size={20} />
            </div>
            <p className="font-semibold">No drivers are currently opted in.</p>
            <p className="text-xs text-black/55 mt-1.5 max-w-sm mx-auto">
              To test: register a driver account, complete the driver profile, and toggle
              "Available" on.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold">
                Available drivers
              </h2>
              <span className="text-xs text-black/50">
                {drivers.length} driver{drivers.length > 1 ? 's' : ''} available
              </span>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {drivers.map((d) => (
                <DriverCard
                  key={d.profile.id}
                  d={d}
                  selected={selected === d.profile.id}
                  onSelect={() => setSelected(d.profile.id)}
                />
              ))}
            </div>

            {err && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-black/15 bg-black/[0.03] px-3.5 py-2.5 text-sm">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{err}</span>
              </div>
            )}

            {/* Sticky bottom action bar */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white p-4 sm:p-5 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-black/55">
                <UserCheck size={16} className="text-black" />
                {selected ? (
                  <span className="font-medium text-black">
                    Driver selected — ready to send request
                  </span>
                ) : (
                  <span>Select a driver above to continue</span>
                )}
              </div>

              <button
                onClick={sendRequest}
                disabled={!selected || submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-black text-white font-semibold hover:bg-black/85 disabled:opacity-50 transition-colors shadow-sm"
              >
                {submitting ? (
                  <Spinner label="Sending request…" size="sm" fullScreen={false} />
                ) : (
                  <>
                    Send journey request <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}