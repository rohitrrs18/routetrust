import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { listDriverJourneys } from '../../services/journeyService';
import type { Journey } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { Spinner } from '../../components/Spinner';
import {
  ArrowRight, Clock, Car, CheckCircle2, Inbox, MapPin, Flag,
  Navigation, Route as RouteIcon, UserCircle2,
} from 'lucide-react';

export default function DriverDashboard() {
  const { profile } = useAuth();
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    listDriverJourneys(profile.id)
      .then(setJourneys)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profile?.id]);

  const pending = journeys.filter((j) => j.agreement_status === 'passenger_proposed');
  const active = journeys.filter((j) =>
    ['driver_accepted', 'driver_approaching', 'picked_up', 'in_progress'].includes(j.status)
  );
  const completed = journeys.filter((j) => j.status === 'completed');

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
              <Car size={12} />
              Driver dashboard
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Hello, {profile?.full_name?.split(' ')[0] ?? 'driver'}
            </h1>
            <p className="text-black/55 text-sm mt-1.5">
              Review incoming fare proposals and manage your active trips.
            </p>
          </div>

          <Link
            to="/driver/profile"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-black/15 bg-white font-semibold hover:bg-black/[0.04] hover:border-black/30 transition-all self-start sm:self-auto"
          >
            <UserCircle2 size={17} />
            Edit profile
          </Link>
        </div>

        {/* Stat strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-black bg-black text-white p-5 shadow-sm">
            <div className="text-sm font-semibold flex items-center gap-1.5">
              <Inbox size={15} />
              Pending requests
            </div>
            <div className="text-3xl font-bold mt-1.5">{pending.length}</div>
            <div className="text-[11px] text-white/70 mt-1 leading-snug">
              Waiting for your confirmation.
            </div>
          </div>

          <Stat
            icon={<Navigation size={15} />}
            label="Active trips"
            value={active.length}
          />
          <Stat
            icon={<CheckCircle2 size={15} />}
            label="Completed trips"
            value={completed.length}
          />
        </div>

        {/* Pending requests */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Pending requests</h2>
              <p className="text-xs text-black/50 mt-0.5">
                Passengers have proposed a fare and route.
              </p>
            </div>
            {!loading && pending.length > 0 && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-black text-white">
                {pending.length} new
              </span>
            )}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-black/10 bg-white p-8 flex items-center justify-center">
              <Spinner label="Loading requests…" />
            </div>
          ) : pending.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/20 bg-white p-10 text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-3">
                <Inbox size={20} />
              </div>
              <p className="font-semibold text-sm">No pending requests.</p>
              <p className="text-xs text-black/50 mt-1">
                When a passenger proposes a journey, it will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pending.map((j) => (
                <Link
                  key={j.id}
                  to={`/app/journey/${j.id}`}
                  className="group block rounded-2xl border border-black/10 bg-white p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-black/30 hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <MapPin size={14} className="text-black/50 shrink-0" />
                        <span className="truncate">{j.pickup_address}</span>
                        <ArrowRight size={14} className="text-black/40 shrink-0" />
                        <Flag size={14} className="text-black/50 shrink-0" />
                        <span className="truncate">{j.destination_address}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-black/55 mt-2">
                        <span className="inline-flex items-center gap-1">
                          <RouteIcon size={12} />
                          {j.proposed_distance_km} km
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {j.proposed_duration_min} min
                        </span>
                        <span className="font-semibold text-black">
                          ₹{j.proposed_fare_total}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <StatusBadge status={j.status} />
                      <ArrowRight
                        size={16}
                        className="text-black/40 transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* All recent journeys */}
        {!loading && journeys.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight">All journeys</h2>
              <span className="text-xs text-black/50">{journeys.length} total</span>
            </div>

            <div className="space-y-2.5">
              {journeys
                .filter((j) => j.agreement_status !== 'passenger_proposed')
                .map((j) => (
                  <Link
                    key={j.id}
                    to={`/app/journey/${j.id}`}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white px-4 py-3.5 shadow-sm hover:shadow-md hover:border-black/25 transition-all"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {j.pickup_address} → {j.destination_address}
                      </div>
                      <div className="text-xs text-black/50 mt-0.5">
                        {new Date(j.created_at).toLocaleString()} · ₹
                        {j.agreed_fare_total ?? j.proposed_fare_total ?? '—'}
                      </div>
                    </div>
                    <StatusBadge status={j.status} />
                  </Link>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <div className="text-xs uppercase tracking-wide text-black/50 flex items-center gap-1.5">
        {icon}
        {label}
      </div>
      <div className="text-3xl font-bold mt-1.5">{value}</div>
    </div>
  );
}