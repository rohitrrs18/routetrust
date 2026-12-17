import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Spinner } from '../../components/Spinner';
import {
  Trash2, Plus, MapPin, Home, Briefcase, Star, Navigation,
  Hash, AlertCircle, CheckCircle2, Crosshair,
} from 'lucide-react';

interface Saved {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
}

const QUICK_LABELS = [
  { label: 'Home', icon: <Home size={13} /> },
  { label: 'Work', icon: <Briefcase size={13} /> },
  { label: 'Gym', icon: <Star size={13} /> },
];

export default function SavedLocations() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Saved[]>([]);
  const [loading, setLoading] = useState(true);
  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    if (!profile?.id) return;
    const { data } = await supabase
      .from('saved_locations')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    setRows((data as Saved[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [profile?.id]);

  async function add() {
    setErr(null);
    if (!profile?.id) return;
    if (!label.trim() || !address.trim()) {
      setErr('Please enter both a label and an address.');
      return;
    }

    setAdding(true);
    const { error } = await supabase.from('saved_locations').insert({
      user_id: profile.id,
      label: label.trim(),
      address: address.trim(),
      lat: parseFloat(lat) || 0,
      lng: parseFloat(lng) || 0,
    });
    setAdding(false);

    if (error) {
      setErr(error.message);
      return;
    }

    setLabel('');
    setAddress('');
    setLat('');
    setLng('');
    load();
  }

  async function remove(id: string) {
    await supabase.from('saved_locations').delete().eq('id', id);
    load();
  }

  const canSave = !!label.trim() && !!address.trim() && !adding;

  const getLabelIcon = useMemo(() => {
    return (l: string) => {
      const lower = l.toLowerCase();
      if (lower.includes('home')) return <Home size={16} />;
      if (lower.includes('work') || lower.includes('office')) return <Briefcase size={16} />;
      return <MapPin size={16} />;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
              <Navigation size={12} />
              Quick access
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Saved locations</h1>
            <p className="text-black/55 text-sm mt-1.5 max-w-md">
              Frequently used pickup and drop points for faster journey planning.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-black/55">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2">
              <MapPin size={14} />
              <span className="font-semibold text-black">{rows.length}</span>
              saved
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* LEFT: Add form + tips */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                  <Plus size={15} />
                </span>
                <div>
                  <div className="font-semibold text-sm">Add a location</div>
                  <div className="text-xs text-black/50">Save places you visit often.</div>
                </div>
              </div>

              {/* Quick label presets */}
              <div className="mb-4">
                <div className="text-xs font-medium text-black/50 mb-2">Quick labels</div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_LABELS.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => setLabel(q.label)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        label === q.label
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-black/70 border-black/15 hover:border-black/30 hover:bg-black/[0.03]'
                      }`}
                    >
                      {q.icon}
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs font-medium text-black/60">Label</span>
                  <div className="relative mt-1.5">
                    <MapPin
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                    />
                    <input
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="e.g. Home, Work"
                      className="w-full rounded-xl border border-black/15 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-black/60">Address</span>
                  <div className="relative mt-1.5">
                    <Navigation
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                    />
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Full street address"
                      className="w-full rounded-xl border border-black/15 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
                    />
                  </div>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-medium text-black/60">Latitude</span>
                    <div className="relative mt-1.5">
                      <Crosshair
                        size={15}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                      />
                      <input
                        value={lat}
                        onChange={(e) => setLat(e.target.value)}
                        placeholder="12.9716"
                        inputMode="decimal"
                        className="w-full rounded-xl border border-black/15 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-black/60">Longitude</span>
                    <div className="relative mt-1.5">
                      <Hash
                        size={15}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                      />
                      <input
                        value={lng}
                        onChange={(e) => setLng(e.target.value)}
                        placeholder="77.5946"
                        inputMode="decimal"
                        className="w-full rounded-xl border border-black/15 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
                      />
                    </div>
                  </label>
                </div>
              </div>

              {err && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-black/15 bg-black/[0.03] px-3 py-2.5 text-xs">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <span>{err}</span>
                </div>
              )}

              <button
                onClick={add}
                disabled={!canSave}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-black text-white text-sm font-semibold hover:bg-black/85 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus size={15} />
                {adding ? 'Saving…' : 'Save location'}
              </button>
            </div>

            {/* Info card */}
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                  <CheckCircle2 size={15} />
                </span>
                <div className="font-semibold text-sm">Why save locations?</div>
              </div>
              <p className="text-xs text-black/55 leading-relaxed">
                Saved places speed up journey planning by letting you pick frequent pickup
                and drop points with one tap. Coordinates are optional — you can add them
                later or leave them at 0.
              </p>
            </div>
          </div>

          {/* RIGHT: Saved locations list */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-black/10 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-black/10">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                    <MapPin size={15} />
                  </span>
                  <div>
                    <div className="font-semibold text-sm">Your locations</div>
                    <div className="text-xs text-black/50">
                      {loading
                        ? 'Loading…'
                        : rows.length === 0
                        ? 'No locations yet'
                        : `${rows.length} saved location${rows.length > 1 ? 's' : ''}`}
                    </div>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="p-10 flex items-center justify-center">
                  <Spinner label="Loading locations…" />
                </div>
              ) : rows.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-3">
                    <MapPin size={20} />
                  </div>
                  <p className="font-semibold text-sm">No saved locations yet</p>
                  <p className="text-xs text-black/50 mt-1 max-w-xs mx-auto">
                    Add your home, work, or other frequent stops on the left to reuse them
                    when planning a journey.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-black/[0.06]">
                  {rows.map((r) => (
                    <li
                      key={r.id}
                      className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-black/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-white">
                          {getLabelIcon(r.label)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{r.label}</div>
                          <div className="text-xs text-black/55 truncate mt-0.5">
                            {r.address}
                          </div>
                          {(r.lat !== 0 || r.lng !== 0) && (
                            <div className="text-[11px] text-black/40 font-mono mt-1">
                              {Number(r.lat).toFixed(4)}, {Number(r.lng).toFixed(4)}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => remove(r.id)}
                        title="Remove location"
                        className="p-2 rounded-lg text-black/40 hover:text-black hover:bg-black/[0.06] transition-colors shrink-0"
                      >
                        <Trash2 size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}