import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSharedJourney } from '../../services/journeyService';
import { Spinner } from '../../components/Spinner';
import {
  ArrowRight, MapPin, Flag, ShieldCheck, Clock, Car,
  IndianRupee, AlertTriangle, Navigation, Eye, Lock,
} from 'lucide-react';

export default function SharedJourney() {
  const { token } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    getSharedJourney(token)
      .then((d) => {
        if (!d) setErr('This share link is invalid, expired or revoked.');
        else setData(d);
      })
      .catch(() => setErr('Unable to load journey.'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Spinner label="Loading shared journey…" />
      </div>
    );
  }

  if (err) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-black/10 bg-white p-8 text-center shadow-sm">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-4">
            <AlertTriangle size={20} />
          </div>
          <h2 className="text-lg font-bold">Link unavailable</h2>
          <p className="text-sm text-black/55 mt-1.5">{err}</p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-black text-white text-sm font-semibold hover:bg-black/85 transition-colors"
          >
            Go to RouteTrust
          </Link>
        </div>
      </div>
    );
  }

  const j = data.journey;
  const isLive = ['driver_accepted', 'driver_approaching', 'picked_up', 'in_progress'].includes(
    j.status
  );

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
              <Eye size={12} />
              Shared journey · read-only view
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Journey status</h1>
            <p className="text-black/55 text-sm mt-1.5">
              Live updates shared securely by the passenger.
            </p>
          </div>

          {isLive && (
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black text-white text-xs font-semibold shrink-0 self-start">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              Live
            </span>
          )}
        </div>

        {/* Main status card */}
        <div className="rounded-2xl border border-black/10 bg-white shadow-sm overflow-hidden">
          {/* Top status bar */}
          <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
                <Navigation size={17} />
              </span>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-black/45">
                  Current status
                </div>
                <div className="text-sm font-semibold capitalize">
                  {String(j.status).replace(/_/g, ' ')}
                </div>
              </div>
            </div>

            {j.agreed_fare_total != null && (
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-wider text-black/45">
                  Agreed fare
                </div>
                <div className="text-sm font-bold inline-flex items-center gap-0.5">
                  <IndianRupee size={13} />
                  {j.agreed_fare_total}
                  <span className="text-xs font-normal text-black/50 ml-1">
                    {j.fare_breakdown?.currency ?? ''}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Route */}
          <div className="p-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-black/10 bg-black/[0.02] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-black/45 flex items-center gap-1.5 mb-1">
                  <MapPin size={12} /> From
                </div>
                <div className="text-sm font-medium leading-snug">
                  {j.pickup_address}
                </div>
              </div>

              <div className="rounded-xl border border-black/10 bg-black/[0.02] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-black/45 flex items-center gap-1.5 mb-1">
                  <Flag size={12} /> To
                </div>
                <div className="text-sm font-medium leading-snug">
                  {j.destination_address}
                </div>
              </div>
            </div>

            {/* Driver & Vehicle */}
            {(data.driver?.full_name || data.vehicle) && (
              <div className="pt-4 border-t border-black/10 grid sm:grid-cols-2 gap-4">
                {data.driver?.full_name && (
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-white font-bold text-sm">
                      {data.driver.full_name.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-black/45">
                        Driver
                      </div>
                      <div className="text-sm font-semibold mt-0.5">
                        {data.driver.full_name}
                      </div>
                    </div>
                  </div>
                )}

                {data.vehicle && (
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-white">
                      <Car size={17} />
                    </span>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-black/45">
                        Vehicle
                      </div>
                      <div className="text-sm font-semibold mt-0.5">
                        {data.vehicle.model}
                      </div>
                      <div className="text-xs text-black/55 mt-0.5 font-mono">
                        {data.vehicle.registration}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Last location */}
            {data.last_location && (
              <div className="pt-4 border-t border-black/10">
                <div className="text-[11px] uppercase tracking-wider text-black/45 flex items-center gap-1.5 mb-2">
                  <Clock size={12} /> Last known location
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black text-white px-4 py-3">
                  <div className="font-mono text-sm font-semibold">
                    {Number(data.last_location.lat).toFixed(5)},{' '}
                    {Number(data.last_location.lng).toFixed(5)}
                  </div>
                  <div className="text-xs text-white/70">
                    {new Date(data.last_location.recorded_at).toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Safety note */}
        <div className="mt-5 rounded-2xl border border-black/10 bg-white p-4 shadow-sm flex items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-white">
            <Lock size={15} />
          </span>
          <div className="text-xs text-black/60 leading-relaxed">
            <span className="font-semibold text-black">Privacy &amp; expiry:</span> This link
            expires 24 hours after creation and can be revoked by the passenger at any time.
            Location updates are only visible while the journey is active.
          </div>
        </div>

        {/* Footer brand */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-black/45">
          <ShieldCheck size={14} />
          Powered by <span className="font-semibold text-black">RouteTrust</span>
        </div>
      </div>
    </div>
  );
}