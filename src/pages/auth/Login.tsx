import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, LogIn } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { loginSchema, type LoginForm } from '../../lib/validation';
import { Spinner } from '../../components/Spinner';

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();

  async function onSubmit(values: LoginForm) {
    setErr(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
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

      {/* Wider container matching Register */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-3xl border border-black/10 bg-white shadow-xl shadow-black/[0.03] p-6 sm:p-10">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase text-black bg-white ring-1 ring-black/15 mb-4">
              <LogIn size={12} />
              Welcome back
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
            <p className="text-black/55 text-sm mt-1.5">
              Welcome back to RouteTrust.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* 2-column on sm+ to match Register width */}
            <div className="grid sm:grid-cols-2 gap-4">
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

              <Field label="Password" error={errors.password?.message}>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/40"
                  />
                  <input
                    {...register('password')}
                    type="password"
                    autoComplete="current-password"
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
                {isSubmitting ? <Spinner label="Signing in…" /> : 'Sign in'}
              </span>
              {!isSubmitting && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-black/10">
            <p className="text-sm text-black/55 text-center">
              New here?{' '}
              <Link
                to="/register"
                className="font-semibold text-black hover:underline underline-offset-2"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export const inputCls =
  'w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm text-black placeholder:text-black/40 outline-none transition-all focus:border-black focus:ring-2 focus:ring-black/10';

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-black/70">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error && (
        <span className="text-xs text-black/70 font-medium mt-1 block">{error}</span>
      )}
    </label>
  );
}