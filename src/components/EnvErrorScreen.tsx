import { AlertTriangle } from 'lucide-react';

export function EnvErrorScreen({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-xl2 bg-paper border border-amber-200 shadow-card p-6">
        <div className="flex items-center gap-2 text-warn font-semibold">
          <AlertTriangle size={18} /> Configuration error
        </div>
        <p className="text-sm text-ink mt-3">{message}</p>
        <div className="mt-4 rounded-lg bg-cream p-3 text-xs text-mute font-mono leading-relaxed">
          # .env (project root){'\n'}
          VITE_SUPABASE_URL=https://YOURPROJECT.supabase.co{'\n'}
          VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
        </div>
        <p className="text-xs text-mute mt-3">
          After editing <code>.env</code>, stop the dev server (Ctrl+C) and run{' '}
          <code>npm run dev</code> again. Vite reads env vars only at startup.
        </p>
      </div>
    </div>
  );
}