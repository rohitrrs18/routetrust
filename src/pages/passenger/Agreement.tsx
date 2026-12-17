import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getJourney, acceptAgreement, rejectAgreement } from '../../services/journeyService';
import type { Journey } from '../../types';
import { FareBreakdown } from '../../components/FareBreakdown';
import { RouteMap } from '../../components/RouteMap';
import { Spinner } from '../../components/Spinner';
import { computeFare } from '../../utils/fare';
import { useAuth } from '../../hooks/useAuth';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function AgreementPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [journey, setJourney] = useState<Journey | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    getJourney(id).then(setJourney).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  async function confirm() {
    if (!journey) return;
    setBusy(true);
    try {
      const fare = journey.fare_breakdown ?? computeFare(
        journey.proposed_distance_km ?? 0,
        journey.proposed_duration_min ?? 0
      );
      await acceptAgreement(journey.id, fare);
      navigate(`/app/journey/${journey.id}`);
    } finally { setBusy(false); }
  }

  async function cancel() {
    if (!journey) return;
    setBusy(true);
    try { await rejectAgreement(journey.id); navigate('/app'); } finally { setBusy(false); }
  }

  if (loading) return <div className="p-10"><Spinner label="Loading journey…" /></div>;
  if (!journey) return <div className="p-10 text-mute">Journey not found.</div>;

  const proposed = journey.fare_breakdown ?? computeFare(
    journey.proposed_distance_km ?? 0, journey.proposed_duration_min ?? 0
  );
  const canConfirm = journey.agreement_status === 'driver_countered'
    || journey.agreement_status === 'passenger_proposed';
  const isPassenger = profile?.id === journey.passenger_id;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-ink">Confirm your fare</h1>
      <p className="text-mute text-sm mt-1">
        Both you and the driver confirm the same numbers. The fare will not change after confirmation.
      </p>

      <div className="mt-8 grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-xl2 bg-paper border border-black/5 p-5 shadow-card">
            <div className="text-sm text-mute">Route</div>
            <div className="mt-1 text-ink font-medium">
              {journey.pickup_address} → {journey.destination_address}
            </div>
            <div className="text-sm text-mute mt-2">
              {journey.proposed_distance_km} km · {journey.proposed_duration_min} min
              {journey.proposed_data_source === 'manual_fallback' && ' · manual estimate'}
            </div>
            {journey.proposed_data_source && (
              <div className="mt-2 text-xs text-mute">
                Data source: {journey.proposed_data_source === 'osrm_demo' ? 'OSRM demo server (not live traffic)' : 'Manual fallback'}
              </div>
            )}
          </div>
          <FareBreakdown fare={proposed} />
        </div>
        <div className="lg:col-span-2">
          <RouteMap
            origin={[journey.pickup_lat, journey.pickup_lng]}
            destination={[journey.destination_lat, journey.destination_lng]}
            routes={journey.proposed_route_geometry ? [{
              geometry: journey.proposed_route_geometry,
              distanceKm: journey.proposed_distance_km ?? 0,
              durationMinutes: journey.proposed_duration_min ?? 0,
              dataSource: 'osrm_demo',
              disclaimer: '',
            }] : []}
            selectedIndex={0}
            height="340px"
          />
        </div>
      </div>

      <div className="mt-8 rounded-xl2 bg-paper border border-black/5 p-5 shadow-card">
        <div className="flex items-center gap-2 text-sm font-medium text-ink">
          <Clock size={16} className="text-teal" />
          Current status: <span className="text-mute font-normal">{journey.agreement_status.replace(/_/g, ' ')}</span>
        </div>
        {isPassenger && canConfirm && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={confirm} disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal text-white font-medium hover:bg-teal-dark disabled:opacity-60">
              <CheckCircle2 size={16} /> Confirm fare & book
            </button>
            <button onClick={cancel} disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-black/10 text-ink hover:bg-cream">
              <XCircle size={16} /> Cancel request
            </button>
          </div>
        )}
        {!canConfirm && journey.agreement_status === 'agreed' && (
          <p className="text-sm text-ok mt-3">Fare agreed. Journey is now active.</p>
        )}
      </div>
    </div>
  );
}