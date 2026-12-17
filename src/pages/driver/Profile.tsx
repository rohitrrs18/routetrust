import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { driverProfileSchema, type DriverProfileForm } from '../../lib/validation';
import { Field, inputCls } from '../auth/Login';
import { Spinner } from '../../components/Spinner';
import {
  UserCircle2, Phone, FileText, Car, Hash, Users, ShieldCheck,
  CheckCircle2, AlertCircle, Save,
} from 'lucide-react';

export default function DriverProfilePage() {
  const { profile } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DriverProfileForm>({
    resolver: zodResolver(driverProfileSchema),
  });

  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [vehicleId, setVehicleId] = useState<string | null>(null);

  const optedIn = watch('opted_in');

  useEffect(() => {
    if (!profile?.id) return;
    (async () => {
      const { data: dp } = await supabase
        .from('driver_profiles')
        .select('*')
        .eq('id', profile.id)
        .maybeSingle();
      const { data: v } = await supabase
        .from('vehicles')
        .select('*')
        .eq('driver_id', profile.id)
        .limit(1)
        .maybeSingle();

      reset({
        full_name: profile.full_name,
        phone: profile.phone ?? '',
        bio: dp?.bio ?? '',
        opted_in: dp?.opted_in ?? false,
        vehicle_model: v?.model ?? '',
        vehicle_registration: v?.registration ?? '',
        vehicle_type: v?.type ?? 'sedan',
        vehicle_seats: v?.seats ?? 4,
      });
      setVehicleId(v?.id ?? null);
      setLoading(false);
    })();
  }, [profile?.id, reset]);

  async function onSubmit(values: DriverProfileForm) {
    if (!profile?.id) return;
    setMsg(null);

    await supabase
      .from('profiles')
      .update({
        full_name: values.full_name,
        phone: values.phone || null,
      })
      .eq('id', profile.id);

    await supabase.from('driver_profiles').upsert({
      id: profile.id,
      bio: values.bio || null,
      opted_in: values.opted_in,
    });

    if (vehicleId) {
      await supabase
        .from('vehicles')
        .update({
          model: values.vehicle_model,
          registration: values.vehicle_registration,
          type: values.vehicle_type,
          seats: values.vehicle_seats,
        })
        .eq('id', vehicleId);
    } else {
      await supabase.from('vehicles').insert({
        driver_id: profile.id,
        model: values.vehicle_model,
        registration: values.vehicle_registration,
        type: values.vehicle_type,
        seats: values.vehicle_seats,
      });
    }

    setMsg('Saved. You will appear in driver discovery when "Available" is on.');
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Spinner label="Loading profile…" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white ring-1 ring-black/15 mb-3">
            <Car size={12} />
            Driver settings
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Driver profile</h1>
          <p className="text-black/55 text-sm mt-1.5">
            Only opted-in drivers appear in passenger discovery.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Personal Info Card */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 mb-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
                  <UserCircle2 size={18} />
                </span>
                <div>
                  <h2 className="font-semibold text-sm">Personal details</h2>
                  <p className="text-xs text-black/50">How passengers see you.</p>
                </div>
              </div>

              <div className="space-y-4">
                <Field label="Full name" error={errors.full_name?.message}>
                  <div className="relative">
                    <UserCircle2
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                    />
                    <input
                      {...register('full_name')}
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </Field>

                <Field label="Phone" error={errors.phone?.message}>
                  <div className="relative">
                    <Phone
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                    />
                    <input
                      {...register('phone')}
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </Field>

                <Field label="Bio (optional)" error={errors.bio?.message}>
                  <div className="relative">
                    <FileText
                      size={16}
                      className="pointer-events-none absolute left-3 top-3 text-black/40"
                    />
                    <textarea
                      {...register('bio')}
                      rows={4}
                      placeholder="Tell passengers about your experience and driving style..."
                      className={`${inputCls} pl-9 resize-none`}
                    />
                  </div>
                </Field>
              </div>
            </div>

            {/* Vehicle & Availability Card */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
                    <Car size={18} />
                  </span>
                  <div>
                    <h2 className="font-semibold text-sm">Vehicle information</h2>
                    <p className="text-xs text-black/50">Details used for matching.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <Field label="Vehicle model" error={errors.vehicle_model?.message}>
                    <div className="relative">
                      <Car
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                      />
                      <input
                        {...register('vehicle_model')}
                        placeholder="e.g. Maruti Swift Dzire"
                        className={`${inputCls} pl-9`}
                      />
                    </div>
                  </Field>

                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Registration" error={errors.vehicle_registration?.message}>
                      <div className="relative">
                        <Hash
                          size={16}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                        />
                        <input
                          {...register('vehicle_registration')}
                          placeholder="KA 01 AB 1234"
                          className={`${inputCls} pl-9 uppercase`}
                        />
                      </div>
                    </Field>

                    <Field label="Seats" error={errors.vehicle_seats?.message}>
                      <div className="relative">
                        <Users
                          size={16}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                        />
                        <input
                          {...register('vehicle_seats')}
                          type="number"
                          min={1}
                          className={`${inputCls} pl-9`}
                        />
                      </div>
                    </Field>
                  </div>

                  <Field label="Vehicle type" error={errors.vehicle_type?.message}>
                    <select {...register('vehicle_type')} className={inputCls}>
                      {['hatchback', 'sedan', 'suv', 'auto', 'bike', 'van'].map((t) => (
                        <option key={t} value={t} className="capitalize">
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>

              {/* Availability Toggle */}
              <div className="mt-6 pt-6 border-t border-black/10">
                <label className="flex items-center justify-between gap-4 cursor-pointer group">
                  <div>
                    <div className="text-sm font-semibold flex items-center gap-1.5">
                      <ShieldCheck size={15} />
                      Available for passenger requests
                    </div>
                    <p className="text-xs text-black/50 mt-0.5">
                      {optedIn
                        ? 'You are visible in driver discovery.'
                        : 'Turn on to start receiving fare proposals.'}
                    </p>
                  </div>
                  <div className="relative shrink-0">
                    <input
                      type="checkbox"
                      {...register('opted_in')}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-black/15 peer-focus:outline-none rounded-full peer peer-checked:bg-black transition-colors" />
                    <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform peer-checked:translate-x-5" />
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Form Error / Success Message */}
          {msg && (
            <div className="flex items-start gap-2 rounded-xl border border-black/15 bg-black/[0.03] px-4 py-3 text-sm">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
              <span>{msg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-black text-white font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors shadow-sm"
            >
              {isSubmitting ? (
                <Spinner label="Saving…" />
              ) : (
                <>
                  <Save size={17} />
                  Save profile
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}