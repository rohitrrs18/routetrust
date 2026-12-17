import { supabase } from '../lib/supabase';
import type { Journey, JourneyStatus, FareBreakdown, LocationPoint } from '../types';

export async function createJourney(input: {
  passenger_id: string;
  driver_id: string;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  destination_address: string;
  destination_lat: number;
  destination_lng: number;
  proposed_distance_km: number;
  proposed_duration_min: number;
  proposed_fare_total: number;
  proposed_route_geometry: GeoJSON.LineString;
  proposed_data_source: string;
}): Promise<Journey> {
  const { data, error } = await supabase
    .from('journeys')
    .insert({ ...input, status: 'request_sent', agreement_status: 'passenger_proposed' })
    .select()
    .single();
  if (error) throw error;
  return data as Journey;
}

export async function getJourney(id: string): Promise<Journey | null> {
  const { data, error } = await supabase.from('journeys').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return (data as Journey) ?? null;
}

export async function listPassengerJourneys(passengerId: string): Promise<Journey[]> {
  const { data, error } = await supabase
    .from('journeys')
    .select('*')
    .eq('passenger_id', passengerId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return (data as Journey[]) ?? [];
}

export async function listDriverJourneys(driverId: string): Promise<Journey[]> {
  const { data, error } = await supabase
    .from('journeys')
    .select('*')
    .eq('driver_id', driverId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return (data as Journey[]) ?? [];
}

export async function updateStatus(id: string, status: JourneyStatus): Promise<Journey> {
  const { data, error } = await supabase
    .from('journeys')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Journey;
}

export async function completeJourney(journeyId: string, driverId: string): Promise<Journey> {
  const journey = await updateStatus(journeyId, 'completed');
  await supabase.rpc('increment_completed_journeys', { p_driver_id: driverId });
  return journey;
}

export async function acceptAgreement(id: string, fare: FareBreakdown): Promise<Journey> {
  const journey = await getJourney(id);
  if (!journey) throw new Error('Journey not found');
  const { data, error } = await supabase
    .from('journeys')
    .update({
      agreement_status: 'agreed',
      status: 'driver_accepted',
      agreed_fare_total: fare.total,
      agreed_route_geometry: journey.proposed_route_geometry,
      agreed_route_distance_km: journey.proposed_distance_km,
      agreed_route_duration_min: journey.proposed_duration_min,
      fare_breakdown: fare,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Journey;
}

export async function rejectAgreement(id: string): Promise<void> {
  const { error } = await supabase
    .from('journeys')
    .update({ agreement_status: 'rejected', status: 'cancelled' })
    .eq('id', id);
  if (error) throw error;
}

export async function addLocation(
  journeyId: string,
  actor: 'passenger' | 'driver',
  point: LocationPoint
) {
  const { error } = await supabase.from('journey_locations').insert({
    journey_id: journeyId,
    actor,
    lat: point.lat,
    lng: point.lng,
    recorded_at: point.recorded_at ?? new Date().toISOString(),
  });
  if (error) throw error;
}

export async function addEvent(journeyId: string, event_type: string, payload?: unknown) {
  await supabase.from('journey_events').insert({ journey_id: journeyId, event_type, payload });
}

export async function getLatestLocation(journeyId: string): Promise<LocationPoint | null> {
  const { data, error } = await supabase
    .from('journey_locations')
    .select('lat,lng,recorded_at')
    .eq('journey_id', journeyId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as LocationPoint) ?? null;
}

export async function createShare(journeyId: string, createdBy: string): Promise<string> {
  const { data, error } = await supabase
    .from('journey_shares')
    .insert({ journey_id: journeyId, created_by: createdBy })
    .select('token')
    .single();
  if (error) throw error;
  return data.token as string;
}

export async function revokeShare(shareId: string) {
  const { error } = await supabase
    .from('journey_shares')
    .update({ revoked: true })
    .eq('id', shareId);
  if (error) throw error;
}

export async function getSharedJourney(token: string) {
  const { data, error } = await supabase.rpc('get_shared_journey', { share_token: token });
  if (error) throw error;
  return data as any;
}

export async function logEmergency(input: {
  user_id: string;
  journey_id?: string;
  kind: 'sos' | 'deviation' | 'low_battery' | 'offline';
  notes?: string;
  lat?: number;
  lng?: number;
}) {
  await supabase.from('emergency_events').insert(input);
}

export async function getReviewForJourney(journeyId: string) {
  const { data, error } = await supabase
    .from('driver_reviews')
    .select('id, rating, comment, created_at')
    .eq('journey_id', journeyId)
    .maybeSingle();
  if (error) throw error;
  return data as { id: string; rating: number; comment: string | null; created_at: string } | null;
}

export async function submitDriverReview(input: {
  journey_id: string;
  driver_id: string;
  passenger_id: string;
  rating: number;
  comment?: string;
}) {
  const { error } = await supabase.from('driver_reviews').insert({
    journey_id: input.journey_id,
    driver_id: input.driver_id,
    passenger_id: input.passenger_id,
    rating: input.rating,
    comment: input.comment?.trim() || null,
  });
  if (error) throw error;

  await supabase.rpc('recalc_driver_rating', { p_driver_id: input.driver_id });
}