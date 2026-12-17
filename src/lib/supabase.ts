import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const anon = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const envError: string | null = (() => {
  if (!url || !anon) {
    return 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Create a .env file in the project root and restart the dev server.';
  }
  if (!/^https:\/\/.+\.supabase\.co$/.test(url)) {
    return `VITE_SUPABASE_URL looks invalid ("${url}"). It must look like https://xxxxx.supabase.co`;
  }
  if (url.includes('YOUR_PROJECT') || anon.includes('YOUR_ANON_KEY') || url.includes('xxxxx')) {
    return 'You are still using placeholder values. Paste your real Supabase URL and anon key into .env.';
  }
  return null;
})();

export const supabase: SupabaseClient = envError
  ? (null as unknown as SupabaseClient)
  : createClient(url, anon, {
      auth: { persistSession: true, autoRefreshToken: true },
    });