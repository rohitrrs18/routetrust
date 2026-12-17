import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  getJourney,
  updateStatus,
  createShare,
  addLocation,
  addEvent,
  getLatestLocation,
  acceptAgreement,
  rejectAgreement,
  completeJourney,
} from '../../services/journeyService';
import type { Journey, JourneyStatus } from '../../types';
import { RouteMap } from '../../components/RouteMap';
import { FareBreakdown } from '../../components/FareBreakdown';
import { StatusBadge } from '../../components/StatusBadge';
import { Spinner } from '../../components/Spinner';
import { RateDriverCard } from '../../components/RateDriverCard';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useDeviation } from '../../hooks/useDeviation';
import { useAuth } from '../../hooks/useAuth';
import { computeFare } from '../../utils/fare';
import { buildLocationSmsBody, buildSmsUri } from '../../utils/sms';
import {
  Copy, MessageSquare, Share2, AlertTriangle, Navigation,
  MapPin, Flag, ShieldCheck, Clock, Maximize2, TrafficCone,
  CheckCircle2, XCircle, ArrowRight,
} from 'lucide-react';

export default function JourneyTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [journey, setJourney] = useState<Journey | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [latest, setLatest] = useState<{ lat: number; lng: number; recorded_at?: string } | null>(null);
  const [showTraffic, setShowTraffic] = useState(true);
  const [fitKey, setFitKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const isPassenger = profile?.id === journey?.passenger_id;
  const isDriver = profile?.id === journey?.driver_id;

  const geo = useGeolocation(
    !!journey &&
      (isPassenger || isDriver) &&
      ['driver_accepted', 'driver_approaching', 'picked_up', 'in_progress'].includes(journey.status)
  );

  const deviation = useDeviation(
    journey?.id ?? null,
    journey?.agreed_route_geometry ?? journey?.proposed_route_geometry,
    geo,
    !!journey && journey.status === 'in_progress'
  );

  useEffect(() => {
    if (!id) return;
    getJourney(id).then(setJourney).catch(console.error).finally(() => setLoading(false));
    getLatestLocation(id).then(setLatest).catch(console.error);

    const channel = supabase
      .channel(`journey-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'journeys', filter: `id=eq.${id}` },
        (payload) => setJourney(payload.new as Journey)
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'journey_locations', filter: `journey_id=eq.${id}` },
        (payload) => {
          const p = payload.new as any;
          setLatest({ lat: p.lat, lng: p.lng, recorded_at: p.recorded_at });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  useEffect(() => {
    setFitKey((k) => k + 1);
  }, [journey?.id, journey?.status]);

  useEffect(() => {
    if (!journey || geo.lat == null || geo.lng == null) return;
    if (!(isPassenger || isDriver)) return;
    if (!['driver_accepted', 'driver_approaching', 'picked_up', 'in_progress'].includes(journey.status)) return;
    addLocation(journey.id, isPassenger ? 'passenger' : 'driver', {
      lat: geo.lat,
      lng: geo.lng,
      recorded_at: new Date(geo.timestamp ?? Date.now()).toISOString(),
    }).catch(() => {});
  }, [journey?.id, geo.lat, geo.lng]);

  async function advance(status: JourneyStatus) {
    if (!journey) return;
    setBusy(true);
    try {
      if (status === 'completed' && journey.driver_id) {
        await completeJourney(journey.id, journey.driver_id);
      } else {
        await updateStatus(journey.id, status);
      }
      await addEvent(journey.id, 'status_changed', { status });
      const fresh = await getJourney(journey.id);
      setJourney(fresh);
    } finally {
      setBusy(false);
    }
  }

  async function driverAcceptFare() {
    if (!journey) return;
    setBusy(true);
    try {
      const fare =
        journey.fare_breakdown ??
        computeFare(journey.proposed_distance_km ?? 0, journey.proposed_duration_min ?? 0);
      await acceptAgreement(journey.id, fare);
      await addEvent(journey.id, 'fare_accepted_by_driver', { total: fare.total });
      const fresh = await getJourney(journey.id);
      setJourney(fresh);
    } finally {
      setBusy(false);
    }
  }

  async function rejectRequest() {
    if (!journey) return;
    setBusy(true);
    try {
      await rejectAgreement(journey.id);
      await addEvent(journey.id, 'request_rejected', {});
      navigate(isDriver ? '/driver' : '/app');
    } finally {
      setBusy(false);
    }
  }

  async function createShareLink() {
    if (!journey || !profile) return;
    const token = await createShare(journey.id, profile.id);
    setShareUrl(`${window.location.origin}/share/${token}`);
  }

  function openSms() {
    const body = buildLocationSmsBody({
      name: profile?.full_name ?? 'A RouteTrust user',
      lat: geo.lat ?? latest?.lat,
      lng: geo.lng ?? latest?.lng,
      journeyUrl: shareUrl ?? undefined,
      timestamp: new Date().toISOString(),
    });
    window.location.href = buildSmsUri('', body);
  }

  const nextStatus = useMemo((): { next: JourneyStatus; label: string } | null => {
    if (!journey || !isDriver) return null;
    if (journey.status === 'driver_accepted') return { next: 'driver_approaching', label: 'Start approaching pickup' };
    if (journey.status === 'driver_approaching') return { next: 'picked_up', label: 'Passenger picked up' };
    if (journey.status === 'picked_up') return { next: 'in_progress', label: 'Start journey' };
    if (journey.status === 'in_progress') return { next: 'completed', label: 'Complete journey' };
    return null;
  }, [journey, isDriver]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Spinner label="Loading journey…" />
      </div>
    );
  }

  if (!journey) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-4">
            <AlertTriangle size={20} />
          </div>
          <p className="font-semibold">Journey not found.</p>
          <button
            onClick={() => navigate(isDriver ? '/driver' : '/app')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black text-white text-sm font-semibold hover:bg-black/85 transition-colors"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  const live =
    geo.lat != null && geo.lng != null
      ? { lat: geo.lat, lng: geo.lng }
      : latest
      ? { lat: latest.lat, lng: latest.lng }
      : null;

  const isTerminal = ['completed', 'cancelled'].includes(journey.status);
  const routeGeometry = journey.agreed_route_geometry ?? journey.proposed_route_geometry ?? null;

  const proposedFare =
    journey.fare_breakdown ??
    computeFare(journey.proposed_distance_km ?? 0, journey.proposed_duration_min ?? 0);

  const canPassengerCancel =
    isPassenger && ['request_sent', 'driver_accepted', 'driver_approaching'].includes(journey.status);

  const canDriverCancel =
    isDriver && ['request_sent', 'driver_accepted', 'driver_approaching'].includes(journey.status);

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
              <Navigation size={12} />
              Live journey
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Journey</h1>
            <div className="flex items-center gap-2 text-sm text-black/60 mt-2">
              <MapPin size={14} className="shrink-0" />
              <span className="truncate">{journey.pickup_address}</span>
              <ArrowRight size={14} className="shrink-0 text-black/40" />
              <Flag size={14} className="shrink-0" />
              <span className="truncate">{journey.destination_address}</span>
            </div>
          </div>
          <div className="shrink-0">
            <StatusBadge status={journey.status} />
          </div>
        </div>

        {deviation.deviated && (
          <div className="mb-6 rounded-2xl border border-black/15 bg-white p-4 flex items-start gap-3 shadow-sm">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-white">
              <AlertTriangle size={18} />
            </span>
            <div className="text-sm">
              <div className="font-semibold">Off agreed route</div>
              <p className="text-black/60 mt-1 leading-relaxed">
                You are approximately {deviation.distance}m from the agreed path. The driver may
                have a legitimate reason (traffic, road closure). This event has been logged.
              </p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-4">
            <div className="relative rounded-2xl border border-black/10 bg-white shadow-sm overflow-hidden">
              <RouteMap
                origin={[journey.pickup_lat, journey.pickup_lng]}
                destination={[journey.destination_lat, journey.destination_lng]}
                routes={
                  routeGeometry
                    ? [
                        {
                          geometry: routeGeometry,
                          distanceKm: journey.agreed_route_distance_km ?? journey.proposed_distance_km ?? 0,
                          durationMinutes:
                            journey.agreed_route_duration_min ?? journey.proposed_duration_min ?? 0,
                          dataSource: 'osrm_demo',
                          disclaimer: '',
                        },
                      ]
                    : []
                }
                selectedIndex={0}
                live={live}
                height="480px"
                showTraffic={showTraffic}
                autoFit
                fitKey={fitKey}
              />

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
                  title="Zoom to fit route"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-black border border-black/15 hover:bg-black/[0.04] transition-colors shadow-sm"
                >
                  <Maximize2 size={14} />
                  Fit route
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 font-semibold mb-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                  <Navigation size={15} />
                </span>
                Live status
              </div>

              {geo.granted === false && (
                <p className="text-sm text-black/55">
                  Geolocation permission denied. Showing last known location from database instead.
                </p>
              )}

              {geo.granted && geo.lat == null && (
                <div className="flex items-center gap-2 text-sm text-black/55">
                  <Spinner label="Waiting for location fix…" />
                </div>
              )}

              {live && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-black/60">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} />
                    Last update:{' '}
                    {latest?.recorded_at
                      ? new Date(latest.recorded_at).toLocaleTimeString()
                      : 'just now'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck size={14} />
                    Accuracy: {geo.accuracy ? `${Math.round(geo.accuracy)}m` : 'unknown'}
                  </span>
                </div>
              )}

              {live && (
                <div className="mt-3 inline-flex items-center gap-2 text-xs text-black/50 bg-black/[0.04] ring-1 ring-black/10 px-3 py-1.5 rounded-lg">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-black/40" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-black" />
                  </span>
                  {live.lat.toFixed(4)}, {live.lng.toFixed(4)}
                </div>
              )}

              <p className="text-xs text-black/45 mt-3 leading-relaxed">
                Tracking is only active while this tab is in the foreground. Background tracking
                requires a native app.
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="font-semibold">Fare</div>
                <span className="text-[11px] uppercase tracking-wide text-black/45">
                  {journey.agreement_status.replace(/_/g, ' ')}
                </span>
              </div>
              <FareBreakdown fare={proposedFare} />
            </div>

            {/* PASSENGER: Rate driver after completion */}
            {isPassenger && journey.status === 'completed' && journey.driver_id && profile?.id && (
              <RateDriverCard
                journeyId={journey.id}
                driverId={journey.driver_id}
                passengerId={profile.id}
              />
            )}

            {/* DRIVER: Accept or reject pending request */}
            {isDriver && journey.status === 'request_sent' && (
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm space-y-3">
                <div className="font-semibold">Passenger request</div>
                <p className="text-xs text-black/55 leading-relaxed">
                  Review the route and fare above. Accepting locks in the exact fare shown and
                  starts the journey workflow.
                </p>
                <button
                  onClick={driverAcceptFare}
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-black text-white font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors"
                >
                  <CheckCircle2 size={17} /> Accept fare & start
                </button>
                <button
                  onClick={rejectRequest}
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-black/15 bg-white text-black font-semibold hover:bg-black/[0.04] disabled:opacity-60 transition-colors"
                >
                  <XCircle size={16} /> Reject request
                </button>
              </div>
            )}

            {/* PASSENGER: Waiting state */}
            {isPassenger && journey.status === 'request_sent' && (
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="font-semibold mb-1">Waiting for driver</div>
                <p className="text-sm text-black/55">
                  Your request and proposed fare have been sent. The driver will accept or reject shortly.
                </p>
              </div>
            )}

            {/* PASSENGER ONLY: Share & SMS safety actions (active journeys only) */}
            {isPassenger && !isTerminal && (
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm space-y-3">
                <div className="font-semibold">Passenger safety actions</div>

                <button
                  onClick={createShareLink}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-black text-white font-semibold hover:bg-black/85 transition-colors"
                >
                  <Share2 size={16} /> Share with family
                </button>

                {shareUrl && (
                  <div className="text-xs bg-black/[0.04] ring-1 ring-black/10 p-3 rounded-xl break-all">
                    <div className="flex items-center justify-between mb-1.5">
                      <strong className="inline-flex items-center gap-1.5">
                        <Share2 size={12} /> Share link
                      </strong>
                      <button
                        onClick={() => navigator.clipboard.writeText(shareUrl)}
                        className="inline-flex items-center gap-1 hover:underline font-medium"
                      >
                        <Copy size={12} /> Copy
                      </button>
                    </div>
                    <span className="text-black/65">{shareUrl}</span>
                  </div>
                )}

                <button
                  onClick={openSms}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-black/15 bg-white text-black font-semibold hover:bg-black/[0.04] transition-colors"
                >
                  <MessageSquare size={16} /> Prepare SMS with location
                </button>

                <p className="text-xs text-black/45 leading-relaxed">
                  Browsers cannot send SMS silently. This opens your SMS app with the message
                  pre-filled — you send it manually.
                </p>
              </div>
            )}

            {/* DRIVER: Controls panel */}
            {isDriver && !isTerminal && (
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm space-y-2">
                <div className="font-semibold">Driver controls</div>
                <p className="text-xs text-black/55 leading-relaxed">
                  Advance the journey status as you approach, pick up and drop off the passenger.
                </p>
              </div>
            )}

            {isDriver && nextStatus && (
              <button
                onClick={() => advance(nextStatus.next)}
                disabled={busy}
                className="w-full py-3.5 rounded-xl bg-black text-white font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
              >
                {nextStatus.next === 'completed' ? (
                  <CheckCircle2 size={17} />
                ) : (
                  <ArrowRight size={17} />
                )}
                {nextStatus.label}
              </button>
            )}

            {/* Cancel — only before passenger pickup */}
            {canPassengerCancel && (
              <button
                onClick={() => advance('cancelled')}
                disabled={busy}
                className="w-full py-2.5 rounded-xl border border-black/15 bg-white text-black font-semibold hover:bg-black/[0.04] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
              >
                <XCircle size={16} />
                Cancel journey
              </button>
            )}

            {canDriverCancel && (
              <button
                onClick={() => advance('cancelled')}
                disabled={busy}
                className="w-full py-2.5 rounded-xl border border-black/15 bg-white text-black font-semibold hover:bg-black/[0.04] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
              >
                <XCircle size={16} />
                Cancel journey
              </button>
            )}

            {isPassenger && ['picked_up', 'in_progress'].includes(journey.status) && (
              <div className="rounded-2xl border border-black/10 bg-white p-4 text-xs text-black/55 leading-relaxed">
                Journey is already in progress. Cancellation is disabled for safety. Use{' '}
                <strong>Share with family</strong> or <strong>Prepare SMS</strong> if you need assistance.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}