export type Role = 'passenger' | 'driver';

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  phone?: string | null;
  created_at?: string;
}

export interface DriverProfile {
  id: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  opted_in: boolean;
  rating: number;
  completed_journeys: number;
  bio?: string | null;
  photo_url?: string | null;
}

export interface Vehicle {
  id: string;
  driver_id: string;
  model: string;
  registration: string;
  type: 'hatchback' | 'sedan' | 'suv' | 'auto' | 'bike' | 'van';
  seats: number;
}

export type JourneyStatus =
  | 'request_sent'
  | 'driver_accepted'
  | 'driver_approaching'
  | 'picked_up'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type AgreementStatus =
  | 'pending'
  | 'passenger_proposed'
  | 'driver_countered'
  | 'agreed'
  | 'rejected';

export interface FareBreakdown {
  base: number;
  distance: number;
  duration: number;
  waiting: number;
  tolls: number;
  total: number;
  currency: string;
  note: string;
}

export interface Journey {
  id: string;
  passenger_id: string;
  driver_id?: string | null;
  status: JourneyStatus;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  destination_address: string;
  destination_lat: number;
  destination_lng: number;
  proposed_distance_km?: number;
  proposed_duration_min?: number;
  proposed_fare_total?: number;
  proposed_route_geometry?: GeoJSON.LineString;
  proposed_data_source?: string;
  agreed_fare_total?: number;
  agreed_route_geometry?: GeoJSON.LineString;
  agreed_route_distance_km?: number;
  agreed_route_duration_min?: number;
  fare_breakdown?: FareBreakdown;
  agreement_status: AgreementStatus;
  created_at: string;
  updated_at: string;
}

export interface RouteCandidate {
  distanceKm: number;
  durationMinutes: number;
  geometry: GeoJSON.LineString;
  dataSource: 'osrm_demo' | 'manual_fallback';
  disclaimer: string;
}

export interface LocationPoint {
  lat: number;
  lng: number;
  recorded_at?: string;
}