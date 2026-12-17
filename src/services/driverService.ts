import { supabase } from '../lib/supabase';
import type { DriverProfile, Profile, Vehicle } from '../types';

export interface ReviewRow {
  id: string;
  driver_id: string;
  passenger_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface DriverWithDetails {
  profile: Profile;
  driver: DriverProfile;
  vehicle?: Vehicle;
  reviews?: ReviewRow[];
  reviewCount?: number;
}

export async function listDrivers(): Promise<DriverWithDetails[]> {
  const { data: drivers, error } = await supabase
    .from('driver_profiles')
    .select('id, verification_status, opted_in, rating, completed_journeys, bio, photo_url')
    .eq('opted_in', true);
  if (error) throw error;
  if (!drivers?.length) return [];

  const ids = drivers.map((d) => d.id);

  const [{ data: profiles }, { data: vehicles }, { data: reviews }] = await Promise.all([
    supabase.from('profiles').select('id, role, full_name, phone').in('id', ids),
    supabase.from('vehicles').select('*').in('driver_id', ids),
    supabase
      .from('driver_reviews')
      .select('id, driver_id, passenger_id, rating, comment, created_at')
      .in('driver_id', ids)
      .order('created_at', { ascending: false })
      .limit(200),
  ]);

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p as Profile]));
  const vehicleMap = new Map<string, Vehicle>();
  (vehicles ?? []).forEach((v) => {
    if (!vehicleMap.has(v.driver_id)) vehicleMap.set(v.driver_id, v as Vehicle);
  });

  const reviewsByDriver = new Map<string, ReviewRow[]>();
  (reviews ?? []).forEach((r) => {
    const list = reviewsByDriver.get(r.driver_id) ?? [];
    list.push(r as ReviewRow);
    reviewsByDriver.set(r.driver_id, list);
  });

  return drivers
    .map((d) => {
      const profile = profileMap.get(d.id);
      if (!profile) return null;
      const driverReviews = reviewsByDriver.get(d.id) ?? [];
      return {
        profile,
        driver: d as DriverProfile,
        vehicle: vehicleMap.get(d.id),
        reviews: driverReviews.slice(0, 2),
        reviewCount: driverReviews.length,
      };
    })
    .filter(Boolean) as DriverWithDetails[];
}