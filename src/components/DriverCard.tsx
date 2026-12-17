import { Link } from 'react-router-dom';
import { Star, ShieldCheck, Car, CheckCircle2, MessageSquare } from 'lucide-react';
import type { DriverWithDetails } from '../services/driverService';

export function DriverCard({
  d, selected, onSelect,
}: { d: DriverWithDetails; selected?: boolean; onSelect: () => void }) {
  const initials = d.profile.full_name
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const verified = d.driver.verification_status === 'verified';

  return (
    <div
      className={`rounded-xl2 bg-paper p-4 border transition ${
        selected ? 'border-teal shadow-card' : 'border-black/5 shadow-sm hover:shadow-card'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 rounded-full bg-teal-soft text-teal-dark flex items-center justify-center font-semibold">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="font-medium text-ink truncate">{d.profile.full_name}</div>
            {verified && (
              <span title="Verified" className="text-teal flex-shrink-0">
                <ShieldCheck size={14} />
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-mute mt-1">
            <span className="flex items-center gap-1">
              <Star size={12} className="text-amber-500" /> {Number(d.driver.rating).toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 size={12} /> {d.driver.completed_journeys} trips
            </span>
          </div>
          {d.vehicle && (
            <div className="text-xs text-mute mt-1 flex items-center gap-1.5">
              <Car size={12} /> {d.vehicle.model} · {d.vehicle.registration} · {d.vehicle.type}
            </div>
          )}
        </div>
      </div>

      {d.driver.bio && <p className="text-sm text-mute mt-3 line-clamp-2">{d.driver.bio}</p>}

      {d.reviews && d.reviews.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {d.reviews.map((r) => (
            <div key={r.id} className="text-xs bg-cream rounded-lg px-2.5 py-1.5">
              <div className="flex items-center gap-1 text-amber-600 mb-0.5">
                {'★'.repeat(r.rating)}
                <span className="text-mute ml-1">({r.rating}.0)</span>
              </div>
              {r.comment && <div className="text-mute italic line-clamp-2">"{r.comment}"</div>}
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <Link
          to={`/driver-public/${d.profile.id}`}
          className="text-xs px-3 py-1.5 rounded-lg border border-black/10 text-mute hover:text-ink flex items-center gap-1"
        >
          <MessageSquare size={12} /> {d.reviewCount ?? 0} reviews
        </Link>
        <button
          type="button"
          onClick={onSelect}
          className={`text-sm px-3 py-1.5 rounded-lg font-medium ${
            selected ? 'bg-teal text-white' : 'bg-ink text-white hover:bg-black'
          }`}
        >
          {selected ? 'Selected' : 'Select'}
        </button>
      </div>
    </div>
  );
}