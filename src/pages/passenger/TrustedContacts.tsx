import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Spinner } from '../../components/Spinner';
import {
  Trash2, Plus, Users, Phone, User, Link2, ShieldCheck,
  Copy, CheckCircle2, AlertCircle, MessageSquare,
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship: string | null;
}

export default function TrustedContacts() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rel, setRel] = useState('');
  const [adding, setAdding] = useState(false);
  const [formErr, setFormErr] = useState<string | null>(null);

  async function load() {
    if (!profile?.id) return;
    const { data } = await supabase
      .from('trusted_contacts')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    setRows((data as Contact[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [profile?.id]);

  async function add() {
    setFormErr(null);
    if (!profile?.id) return;
    if (!name.trim()) return setFormErr('Please enter a name.');
    if (!phone.trim()) return setFormErr('Please enter a phone number.');
    if (phone.replace(/\D/g, '').length < 7) {
      return setFormErr('Enter a valid phone number (at least 7 digits).');
    }

    setAdding(true);
    const { error } = await supabase.from('trusted_contacts').insert({
      user_id: profile.id,
      name: name.trim(),
      phone: phone.trim(),
      relationship: rel.trim() || null,
    });
    setAdding(false);

    if (error) {
      setFormErr(error.message);
      return;
    }
    setName('');
    setPhone('');
    setRel('');
    load();
  }

  async function remove(id: string) {
    await supabase.from('trusted_contacts').delete().eq('id', id);
    load();
  }

  const canAdd = !!name.trim() && !!phone.trim() && !adding;

  const relationshipOptions = useMemo(
    () => ['Family', 'Spouse', 'Parent', 'Sibling', 'Friend', 'Colleague'],
    []
  );

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
              <ShieldCheck size={12} />
              Safety circle
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Trusted contacts</h1>
            <p className="text-black/55 text-sm mt-1.5 max-w-md">
              Family or friends who can receive secure journey links. You control who has access,
              and you can revoke a link at any time.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-black/55">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2">
              <Users size={14} />
              <span className="font-semibold text-black">{rows.length}</span>
              saved
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* LEFT: add form + info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                  <Plus size={15} />
                </span>
                <div>
                  <div className="font-semibold text-sm">Add a contact</div>
                  <div className="text-xs text-black/50">They only see journeys you share.</div>
                </div>
              </div>

              <div className="space-y-3">
                <FieldBlock label="Full name">
                  <div className="relative">
                    <User
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                    />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && add()}
                      placeholder="e.g. Anita Sharma"
                      className="w-full rounded-xl border border-black/15 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
                    />
                  </div>
                </FieldBlock>

                <FieldBlock label="Phone number">
                  <div className="relative">
                    <Phone
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && add()}
                      placeholder="+91 98765 43210"
                      inputMode="tel"
                      className="w-full rounded-xl border border-black/15 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
                    />
                  </div>
                </FieldBlock>

                <FieldBlock label="Relationship (optional)">
                  <div className="relative">
                    <Link2
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                    />
                    <input
                      value={rel}
                      onChange={(e) => setRel(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && add()}
                      list="relationship-options"
                      placeholder="e.g. Spouse, Friend"
                      className="w-full rounded-xl border border-black/15 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10"
                    />
                    <datalist id="relationship-options">
                      {relationshipOptions.map((o) => (
                        <option key={o} value={o} />
                      ))}
                    </datalist>
                  </div>
                </FieldBlock>
              </div>

              {formErr && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-black/15 bg-black/[0.03] px-3 py-2.5 text-xs">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <span>{formErr}</span>
                </div>
              )}

              <button
                onClick={add}
                disabled={!canAdd}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-black text-white text-sm font-semibold hover:bg-black/85 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus size={15} />
                {adding ? 'Adding…' : 'Add contact'}
              </button>
            </div>

            {/* How sharing works */}
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                  <ShieldCheck size={15} />
                </span>
                <div className="font-semibold text-sm">How sharing works</div>
              </div>
              <ul className="space-y-2.5 text-xs text-black/60">
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-black" />
                  Contacts only receive a link when you create one for a journey.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-black" />
                  Links can be copied and sent by WhatsApp or SMS manually.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-black" />
                  Revoke access at any time — previously shared links stop working.
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT: contacts list */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-black/10 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-black/10">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                    <Users size={15} />
                  </span>
                  <div>
                    <div className="font-semibold text-sm">Saved contacts</div>
                    <div className="text-xs text-black/50">
                      {loading
                        ? 'Loading…'
                        : rows.length === 0
                        ? 'No contacts yet'
                        : `${rows.length} contact${rows.length > 1 ? 's' : ''}`}
                    </div>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="p-10 flex items-center justify-center">
                  <Spinner label="Loading contacts…" />
                </div>
              ) : rows.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-3">
                    <Users size={20} />
                  </div>
                  <p className="font-semibold text-sm">No contacts yet</p>
                  <p className="text-xs text-black/50 mt-1 max-w-xs mx-auto">
                    Add a family member or friend on the left to share journey links with them.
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
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-white font-bold text-sm">
                          {r.name.trim().charAt(0).toUpperCase() || '?'}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold truncate">
                            <span className="truncate">{r.name}</span>
                            {r.relationship && (
                              <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-black/[0.06] text-black/70">
                                {r.relationship}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-black/55 mt-0.5">
                            <Phone size={12} />
                            <span>{r.phone}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => navigator.clipboard?.writeText(r.phone)}
                          title="Copy phone number"
                          className="p-2 rounded-lg text-black/40 hover:text-black hover:bg-black/[0.06] transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          <Copy size={15} />
                        </button>
                        <button
                          onClick={() => remove(r.id)}
                          title="Remove contact"
                          className="p-2 rounded-lg text-black/40 hover:text-black hover:bg-black/[0.06] transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer note */}
            <div className="mt-4 flex items-start gap-2 text-xs text-black/45 px-1">
              <MessageSquare size={13} className="mt-0.5 shrink-0" />
              <p className="leading-relaxed">
                Contacts are stored in your account and are not notified automatically. Browsers
                cannot send SMS silently — you send the message manually from your SMS app.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FieldBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-black/60">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}