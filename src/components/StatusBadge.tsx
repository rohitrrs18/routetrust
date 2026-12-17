import type { JourneyStatus } from '../types';

const MAP: Record<JourneyStatus, { label: string; cls: string }> = {
  request_sent:       { label: 'Request sent',       cls: 'bg-amber-50 text-amber-800' },
  driver_accepted:    { label: 'Driver accepted',    cls: 'bg-teal-soft text-teal-dark' },
  driver_approaching: { label: 'Driver approaching', cls: 'bg-teal-soft text-teal-dark' },
  picked_up:          { label: 'Passenger picked up',cls: 'bg-teal-soft text-teal-dark' },
  in_progress:        { label: 'In progress',        cls: 'bg-teal text-white' },
  completed:          { label: 'Completed',          cls: 'bg-emerald-50 text-ok' },
  cancelled:          { label: 'Cancelled',          cls: 'bg-rose-50 text-danger' },
};

export function StatusBadge({ status }: { status: JourneyStatus }) {
  const m = MAP[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${m.cls}`}>
      {m.label}
    </span>
  );
}