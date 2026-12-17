import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { User, Car, Mail, Phone, Lock, UserCircle2, ArrowRight, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { registerSchema, type RegisterForm } from '../../lib/validation';
import { Spinner } from '../../components/Spinner';
import { Field, inputCls } from './Login';

const ROLES = [
  {
    value: 'passenger' as const,
    label: 'Passenger',
    desc: 'Choose your driver, route and fare.',
    icon: <User size={18} />,
  },
  {
    value: 'driver' as const,
    label: 'Driver',
    desc: 'Accept fares you agree to.',
    icon: <Car size={18} />,
  },
];

export default function Register() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'passenger' },
  });

  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();
  const role = watch('role');

  async function onSubmit(values: RegisterForm) {
    setErr(null);
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          role: values.role,
          full_name: values.full_name,
          phone: values.phone ?? null,
        },
      },
    });
    if (error) {
      setErr(error.message);
      return;
    }
    navigate('/');
  }

  return (
    <div className="relative overflow-hidden min-h-screen bg-white text-black">
      {/* Background — subtle monochrome dot grid */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: 'radial-gradient(#000 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      </div>

      {/* Wider container */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-3xl border border-black/10 bg-white shadow-xl shadow-black/[0.03] p-6 sm:p-10">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase text-black bg-white ring-1 ring-black/15 mb-4">
              <UserCircle2 size={12} />
              Get started
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Create account</h1>
            <p className="text-black/55 text-sm mt-1.5">
              Register as a passenger or a driver.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Role selector — wider cards */}
            <div className="grid sm:grid-cols-2 gap-3">
              {ROLES.map((r) => {
                const active = role === r.value;
                return (
                  <label
                    key={r.value}
                    className={`group cursor-pointer rounded-2xl border p-4 transition-all duration-200 ${
                      active
                        ? 'border-black bg-black/[0.03] ring-1 ring-black shadow-sm'
                        : 'border-black/10 bg-white hover:border-black/30 hover:bg-black/[0.02]'
                    }`}
                  >
                    <input
                      type="radio"
                      value={r.value}
                      {...register('role')}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all ${
                          active
                            ? 'bg-black text-white shadow-sm'
                            : 'bg-black/[0.06] text-black/60 group-hover:bg-black group-hover:text-white'
                        }`}
                      >
                        {r.icon}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-semibold ${
                            active ? 'text-black' : 'text-black/80'
                          }`}
                        >
                          {r.label}
                        </div>
                        <div className="text-xs text-black/50 leading-snug mt-0.5">
                          {r.desc}
                        </div>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* 2-column fields on sm+ */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" error={errors.full_name?.message}>
                <div className="relative">
                  <UserCircle2
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                  />
                  <input
                    {...register('full_name')}
                    autoComplete="name"
                    className={`${inputCls} pl-9`}
                  />
                </div>
              </Field>

              <Field label="Email" error={errors.email?.message}>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                  />
                  <input
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    className={`${inputCls} pl-9`}
                  />
                </div>
              </Field>

              <Field label="Phone (optional)" error={errors.phone?.message}>
                <div className="relative">
                  <Phone
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                  />
                  <input
                    {...register('phone')}
                    autoComplete="tel"
                    className={`${inputCls} pl-9`}
                  />
                </div>
              </Field>

              <Field label="Password" error={errors.password?.message}>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                  />
                  <input
                    {...register('password')}
                    type="password"
                    autoComplete="new-password"
                    className={`${inputCls} pl-9`}
                  />
                </div>
              </Field>
            </div>

            {err && (
              <div className="flex items-start gap-2 rounded-xl border border-black/15 bg-black/[0.03] px-3.5 py-2.5 text-sm">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{err}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white bg-black hover:bg-black/85 transition-all duration-200 shadow-sm hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <span>
                {isSubmitting ? <Spinner label="Creating account…" /> : 'Create account'}
              </span>
              {!isSubmitting && (
                <ArrowRight size={17} />
              )}
            </button>

            <p className="text-xs text-black/45 leading-relaxed">
              After signup, check your Supabase project to confirm your email if confirmation is enabled.
            </p>
          </form>

          <div className="mt-7 pt-5 border-t border-black/10">
            <p className="text-sm text-black/55 text-center">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-black hover:underline underline-offset-2"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}