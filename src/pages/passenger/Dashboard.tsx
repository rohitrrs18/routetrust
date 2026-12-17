import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { listPassengerJourneys } from '../../services/journeyService';
import type { Journey } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { Spinner } from '../../components/Spinner';
import {
  ArrowRight, MapPin, Plus, Users, ShieldCheck, Clock, Navigation,
} from 'lucide-react';

export default function PassengerDashboard() {
  const { profile } = useAuth();
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    listPassengerJourneys(profile.id)
      .then(setJourneys)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profile?.id]);

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';
  const activeCount = journeys.filter((j) =>
    ['planned', 'active', 'in_progress'].includes(j.status)
  ).length;

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase text-black bg-white ring-1 ring-black/15 mb-3">
              <Navigation size={12} />
              Passenger dashboard
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome, {firstName}
            </h1>
            <p className="text-black/55 text-sm mt-1.5">
              Where would you like to go today?
            </p>
          </div>

          <Link
            to="/app/plan"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-white bg-black hover:bg-black/85 transition-colors self-start sm:self-auto shadow-sm"
          >
            <Plus size={17} />
            <span>Book a journey</span>
          </Link>
        </div>

        {/* Quick stat strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
          <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
            <div className="text-2xl font-bold">{journeys.length}</div>
            <div className="text-[11px] uppercase tracking-wide text-black/50 mt-0.5">
              Total journeys
            </div>
          </div>
          <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
            <div className="text-2xl font-bold">{activeCount}</div>
            <div className="text-[11px] uppercase tracking-wide text-black/50 mt-0.5">
              Active now
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-black/10 bg-black text-white p-4 shadow-sm">
            <div className="text-sm font-semibold flex items-center gap-1.5">
              <ShieldCheck size={15} />
              Safety ready
            </div>
            <div className="text-[11px] text-white/75 mt-1 leading-snug">
              Sharing is off by default. Turn it on per journey.
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          <Link
            to="/app/locations"
            className="group rounded-2xl border border-black/10 bg-white p-5 shadow-sm hover:shadow-md hover:border-black/25 transition-all duration-200 flex items-start gap-3"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-white transition-transform group-hover:scale-105">
              <MapPin size={18} />
            </span>
            <div>
              <div className="font-semibold">Saved locations</div>
              <p className="text-sm text-black/55 mt-1">Home, work, frequent stops.</p>
            </div>
          </Link>

          <Link
            to="/app/contacts"
            className="group rounded-2xl border border-black/10 bg-white p-5 shadow-sm hover:shadow-md hover:border-black/25 transition-all duration-200 flex items-start gap-3"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-white transition-transform group-hover:scale-105">
              <Users size={18} />
            </span>
            <div>
              <div className="font-semibold">Trusted contacts</div>
              <p className="text-sm text-black/55 mt-1">
                People who can receive journey links.
              </p>
            </div>
          </Link>
        </div>

        {/* Recent journeys */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold tracking-tight">Recent journeys</h2>
          {journeys.length > 0 && (
            <span className="text-xs text-black/50">
              {journeys.length} total
            </span>
          )}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-black/10 bg-white p-8 flex items-center justify-center">
            <Spinner label="Loading journeys…" />
          </div>
        ) : journeys.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/20 bg-white p-10 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-4">
              <Clock size={20} />
            </div>
            <p className="font-semibold">No journeys yet.</p>
            <p className="text-sm text-black/55 mt-1">
              Plan your first trip to see it here.
            </p>
            <Link
              to="/app/plan"
              className="inline-flex items-center gap-1.5 text-black font-semibold text-sm mt-4 hover:underline underline-offset-2"
            >
              Plan your first journey
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {journeys.map((j) => (
              <Link
                key={j.id}
                to={`/app/journey/${j.id}`}
                className="group block rounded-2xl border border-black/10 bg-white p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-black/25 transition-all duration-200"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span className="truncate">{j.pickup_address}</span>
                      <ArrowRight
                        size={14}
                        className="text-black/50 shrink-0 transition-transform group-hover:translate-x-0.5"
                      />
                      <span className="truncate">{j.destination_address}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-black/50 mt-1.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(j.created_at).toLocaleString()}
                      </span>
                      <span className="text-black/20">·</span>
                      <span className="font-medium text-black">
                        {j.agreed_fare_total ?? j.proposed_fare_total ?? '—'}{' '}
                        {j.fare_breakdown?.currency ?? ''}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={j.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}