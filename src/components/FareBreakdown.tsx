import type { FareBreakdown as FB } from '../types';

export function FareBreakdown({ fare }: { fare: FB }) {
  return (
    <div className="rounded-xl border border-black/10 bg-white p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-black">Fare breakdown</div>
        <span className="text-[11px] uppercase tracking-wider text-black/45 font-medium">
          Estimate
        </span>
      </div>

      <dl className="space-y-2 text-sm">
        <Row label="Base fare" value={fare.base} currency={fare.currency} />
        <Row label="Distance component" value={fare.distance} currency={fare.currency} />
        <Row label="Duration component" value={fare.duration} currency={fare.currency} />
        {fare.waiting > 0 && (
          <Row label="Estimated waiting" value={fare.waiting} currency={fare.currency} />
        )}
        {fare.tolls > 0 && (
          <Row label="Tolls (if known)" value={fare.tolls} currency={fare.currency} />
        )}

        <div className="border-t border-black/10 pt-2.5 mt-2.5 flex items-center justify-between font-bold text-black">
          <span>Total estimated</span>
          <span className="tabular-nums">
            {fare.currency} {fare.total.toFixed(2)}
          </span>
        </div>
      </dl>

      {fare.note && (
        <p className="text-xs text-black/50 mt-3 pt-3 border-t border-black/5 leading-relaxed">
          {fare.note}
        </p>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  currency,
}: {
  label: string;
  value: number;
  currency: string;
}) {
  return (
    <div className="flex justify-between text-black/60">
      <dt>{label}</dt>
      <dd className="tabular-nums">{currency} {value.toFixed(2)}</dd>
    </div>
  );
}