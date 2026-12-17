import type { RouteCandidate, FareBreakdown } from '../types';
import { Route, Clock, IndianRupee, AlertCircle, Check } from 'lucide-react';

interface Props {
  route: RouteCandidate;
  fare: FareBreakdown;
  selected: boolean;
  onSelect: () => void;
  index: number;
}

export function RouteCard({ route, fare, selected, onSelect, index }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group text-left w-full rounded-xl p-4 border transition-all duration-200 ${
        selected
          ? 'border-black bg-white ring-2 ring-black shadow-md'
          : 'border-black/10 bg-white hover:border-black/30 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
              selected ? 'bg-black text-white' : 'bg-black/[0.06] text-black/70'
            }`}
          >
            {selected ? <Check size={12} /> : String.fromCharCode(65 + index)}
          </span>
          <span className="text-sm font-semibold text-black">
            Route {String.fromCharCode(65 + index)}
          </span>
        </div>

        <span
          className={`text-[11px] px-2 py-0.5 rounded-full border ${
            route.dataSource === 'osrm_demo'
              ? 'bg-white text-black/60 border-black/15'
              : 'bg-black text-white border-black'
          }`}
        >
          {route.dataSource === 'osrm_demo' ? 'OSRM estimate' : 'Manual estimate'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="flex items-center gap-1.5 text-black/60">
          <Route size={14} /> {route.distanceKm} km
        </div>
        <div className="flex items-center gap-1.5 text-black/60">
          <Clock size={14} /> {route.durationMinutes} min
        </div>
        <div className="flex items-center gap-1.5 text-black font-bold tabular-nums">
          <IndianRupee size={14} /> {fare.total.toFixed(0)}
        </div>
      </div>

      <div className="mt-2.5 pt-2.5 border-t border-black/5 flex items-start gap-1.5 text-xs text-black/50">
        <AlertCircle size={12} className="mt-0.5 shrink-0" />
        <span className="leading-snug">{route.disclaimer}</span>
      </div>
    </button>
  );
}