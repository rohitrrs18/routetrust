import type { FareBreakdown } from '../types';

export interface FareConfig {
  base: number;
  perKm: number;
  perMin: number;
  waiting: number;
  tolls: number;
  currency: string;
}

export const DEFAULT_FARE: FareConfig = {
  base: 40,
  perKm: 12,
  perMin: 1.2,
  waiting: 0,
  tolls: 0,
  currency: 'INR',
};

export function computeFare(
  distanceKm: number,
  durationMin: number,
  config: FareConfig = DEFAULT_FARE
): FareBreakdown {
  const distance = +(distanceKm * config.perKm).toFixed(2);
  const duration = +(durationMin * config.perMin).toFixed(2);
  const total = +(config.base + distance + duration + config.waiting + config.tolls).toFixed(2);
  return {
    base: config.base,
    distance,
    duration,
    waiting: config.waiting,
    tolls: config.tolls,
    total,
    currency: config.currency,
    note: 'Prototype pricing model — not a commercial quote. No live traffic data.',
  };
}