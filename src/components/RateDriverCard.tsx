import { useEffect, useState } from 'react';
import { Star, CheckCircle2 } from 'lucide-react';
import { getReviewForJourney, submitDriverReview } from '../services/journeyService';

interface Props {
  journeyId: string;
  driverId: string;
  passengerId: string;
  driverName?: string;
}

export function RateDriverCard({ journeyId, driverId, passengerId, driverName }: Props) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [existing, setExisting] = useState<{ rating: number; comment: string | null } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    getReviewForJourney(journeyId)
      .then((r) => {
        if (r) {
          setExisting(r);
          setDone(true);
          setRating(r.rating);
          setComment(r.comment ?? '');
        }
      })
      .catch(() => {});
  }, [journeyId]);

  async function submit() {
    if (rating < 1) {
      setErr('Please select a star rating.');
      return;
    }
    setErr(null);
    setBusy(true);
    try {
      await submitDriverReview({
        journey_id: journeyId,
        driver_id: driverId,
        passenger_id: passengerId,
        rating,
        comment,
      });
      setDone(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done && existing) {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 font-semibold text-emerald-700">
          <CheckCircle2 size={18} /> Review submitted
        </div>
        <div className="mt-2 text-amber-500 text-lg">{'★'.repeat(existing.rating)}</div>
        {existing.comment && <p className="text-sm text-black/60 mt-1">"{existing.comment}"</p>}
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 font-semibold text-emerald-700">
          <CheckCircle2 size={18} /> Thank you for rating {driverName ?? 'your driver'}.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm space-y-3">
      <div className="font-semibold">Rate {driverName ?? 'your driver'}</div>
      <p className="text-xs text-black/55">Your review helps other passengers choose the right driver.</p>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setRating(n)}
            className="p-1"
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
          >
            <Star
              size={26}
              className={
                n <= (hover || rating)
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-black/20'
              }
            />
          </button>
        ))}
        {rating > 0 && <span className="ml-2 text-sm text-black/60">{rating}/5</span>}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        placeholder="Share a short note about the ride (optional)"
        className="w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-black"
      />

      {err && <p className="text-xs text-red-600">{err}</p>}

      <button
        onClick={submit}
        disabled={busy || rating < 1}
        className="w-full py-2.5 rounded-xl bg-black text-white font-semibold hover:bg-black/85 disabled:opacity-50 transition-colors"
      >
        {busy ? 'Submitting…' : 'Submit review'}
      </button>
    </div>
  );
}