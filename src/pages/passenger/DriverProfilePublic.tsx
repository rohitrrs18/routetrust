import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Spinner } from '../../components/Spinner';
import { ShieldCheck, Star, Car, ArrowLeft } from 'lucide-react';

export default function DriverProfilePublic() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [{ data: profile }, { data: dp }, { data: vehicle }, { data: reviews }] = await Promise.all([
        supabase.from('profiles').select('id, full_name, role').eq('id', id).maybeSingle(),
        supabase.from('driver_profiles').select('*').eq('id', id).maybeSingle(),
        supabase.from('vehicles').select('*').eq('driver_id', id).limit(1).maybeSingle(),
        supabase
          .from('driver_reviews')
          .select('id, rating, comment, created_at')
          .eq('driver_id', id)
          .order('created_at', { ascending: false })
          .limit(50),
      ]);
      setData({ profile, driver: dp, vehicle, reviews: reviews ?? [] });
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <div className="p-10"><Spinner /></div>;
  if (!data?.profile) return <div className="p-10 text-mute">Driver not found.</div>;

  const { profile, driver, vehicle, reviews } = data;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-mute hover:text-ink mb-6"
      >
        <ArrowLeft size={14} /> Back
      </button>

      <div className="rounded-xl2 bg-paper border border-black/5 p-6 shadow-card">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-full bg-teal-soft text-teal-dark flex items-center justify-center text-xl font-semibold">
            {profile.full_name.split(' ').map((s: string) => s[0]).slice(0, 2).join('')}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-ink">{profile.full_name}</h1>
              {driver?.verification_status === 'verified' && (
                <ShieldCheck size={18} className="text-teal" />
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-mute mt-1">
              <span className="flex items-center gap-1">
                <Star size={14} className="text-amber-500" />
                {Number(driver?.rating ?? 0).toFixed(1)}
              </span>
              <span>{driver?.completed_journeys ?? 0} trips</span>
            </div>
            {driver?.bio && <p className="text-sm text-mute mt-3">{driver.bio}</p>}
            {vehicle && (
              <div className="mt-3 flex items-center gap-2 text-sm text-ink bg-cream rounded-lg px-3 py-2">
                <Car size={14} className="text-teal" />
                {vehicle.model} · {vehicle.registration} · {vehicle.type} · {vehicle.seats} seats
              </div>
            )}
          </div>
        </div>
      </div>

      <h2 className="text-lg font-semibold text-ink mt-8 mb-3">Reviews ({reviews.length})</h2>
      {reviews.length === 0 ? (
        <p className="text-sm text-mute">No reviews yet.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r: any) => (
            <div key={r.id} className="rounded-xl2 bg-paper border border-black/5 p-4 shadow-sm">
              <div className="flex items-center gap-1 text-amber-500 text-sm">
                {'★'.repeat(r.rating)}
                <span className="text-mute text-xs ml-2">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </div>
              {r.comment && <p className="text-sm text-ink mt-1.5">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}