import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listDriverJourneys } from '../../services/journeyService';
import { useAuth } from '../../hooks/useAuth';
import type { Journey } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { Spinner } from '../../components/Spinner';
import {
  ArrowRight, MapPin, Flag, Clock, Route as RouteIcon,
  Inbox, CheckCircle2, IndianRupee, FileText,
} from 'lucide-react';

type FilterTab = 'pending' | 'all';

export default function DriverRequests() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<FilterTab>('pending');

  useEffect(() => {
    if (!profile?.id) return;
    listDriverJourneys(profile.id)
      .then(setRows)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profile?.id]);

  const pending = useMemo(
    () => rows.filter((j) => j.agreement_status === 'passenger_proposed'),
    [rows]
  );

  const displayed = tab === 'pending' ? pending : rows;

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
              <Inbox size={12} />
              Incoming proposals
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Journey requests</h1>
            <p className="text-black/55 text-sm mt-1.5">
              Review passenger-proposed routes and fares before confirming.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-black/55">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2">
              <Inbox size={14} />
              <span className="font-semibold text-black">{pending.length}</span>
              pending
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2">
              <FileText size={14} />
              <span className="font-semibold text-black">{rows.length}</span>
              total
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="inline-flex rounded-xl border border-black/10 bg-black/[0.03] p-1 mb-6">
          <button
            onClick={() => setTab('pending')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === 'pending'
                ? 'bg-black text-white shadow-sm'
                : 'text-black/60 hover:text-black'
            }`}
          >
            Pending ({pending.length})
          </button>
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === 'all'
                ? 'bg-black text-white shadow-sm'
                : 'text-black/60 hover:text-black'
            }`}
          >
            All requests ({rows.length})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="rounded-2xl border border-black/10 bg-white p-10 flex items-center justify-center">
            <Spinner label="Loading requests…" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/20 bg-white p-12 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-3">
              {tab === 'pending' ? <Inbox size={20} /> : <FileText size={20} />}
            </div>
            <p className="font-semibold text-sm">
              {tab === 'pending' ? 'No pending requests.' : 'No requests yet.'}
            </p>
            <p className="text-xs text-black/50 mt-1 max-w-xs mx-auto">
              {tab === 'pending'
                ? 'New passenger proposals will appear here for your confirmation.'
                : 'Journeys proposed to you will be listed here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((j) => {
              const isPending = j.agreement_status === 'passenger_proposed';
              return (
                <Link
                  key={j.id}
                  to={`/app/journey/${j.id}`}
                  className={`group block rounded-2xl border p-4 sm:p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${
                    isPending
                      ? 'border-black/20 bg-white hover:border-black'
                      : 'border-black/10 bg-white hover:border-black/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Route */}
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <MapPin size={14} className="text-black/50 shrink-0" />
                        <span className="truncate">{j.pickup_address}</span>
                        <ArrowRight size={14} className="text-black/40 shrink-0" />
                        <Flag size={14} className="text-black/50 shrink-0" />
                        <span className="truncate">{j.destination_address}</span>
                      </div>

                      {/* Metrics */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-black/55 mt-2">
                        {j.proposed_distance_km != null && (
                          <span className="inline-flex items-center gap-1">
                            <RouteIcon size={12} />
                            {j.proposed_distance_km} km
                          </span>
                        )}
                        {j.proposed_duration_min != null && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            {j.proposed_duration_min} min
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-semibold text-black">
                          <IndianRupee size={12} />
                          {j.proposed_fare_total ?? '—'}
                          <span className="font-normal text-black/50">proposed</span>
                        </span>
                      </div>

                      {/* Agreement status */}
                      <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-black/[0.05] text-black/70">
                        {isPending && <span className="h-1.5 w-1.5 rounded-full bg-black animate-pulse" />}
                        Agreement: {j.agreement_status.replace(/_/g, ' ')}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <StatusBadge status={j.status} />
                      <ArrowRight
                        size={16}
                        className="text-black/40 transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}