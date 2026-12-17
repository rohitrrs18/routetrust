import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, envError as supabaseEnvError } from '../lib/supabase';
import type { Profile } from '../types';

interface AuthCtx {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  envError: string | null;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(!supabaseEnvError);

  async function loadProfile(uid: string, attempt = 0) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .maybeSingle();

      if (error) {
        console.error('[RouteTrust] loadProfile error', error);
        setProfile(null);
        return;
      }

      if (!data && attempt < 3) {
        await new Promise((r) => setTimeout(r, 400));
        return loadProfile(uid, attempt + 1);
      }

      setProfile((data as Profile) ?? null);
    } catch (e) {
      console.error('[RouteTrust] loadProfile threw', e);
      setProfile(null);
    }
  }

  useEffect(() => {
    if (supabaseEnvError) return;

    let mounted = true;

    supabase.auth.getSession()
      .then(async ({ data, error }) => {
        if (error) console.error('[RouteTrust] getSession', error);
        if (!mounted) return;
        setSession(data.session);
        if (data.session?.user.id) await loadProfile(data.session.user.id);
      })
      .catch((e) => console.error('[RouteTrust] getSession threw', e))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, s) => {
      if (!mounted) return;
      setSession(s);
      if (s?.user.id) await loadProfile(s.user.id);
      else setProfile(null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <Ctx.Provider
      value={{
        session,
        profile,
        loading,
        envError: supabaseEnvError,
        signOut: async () => {
          if (supabase) await supabase.auth.signOut();
        },
        refresh: async () => {
          if (session?.user.id) await loadProfile(session.user.id);
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth(): AuthCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside provider');
  return v;
}