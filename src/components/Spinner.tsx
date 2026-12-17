import { Navigation } from 'lucide-react';

export function Spinner({
  label,
  fullScreen = true,
  size = 'md',
}: {
  label?: string;
  fullScreen?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims = {
    sm: { box: 'h-8 w-8', icon: 14, dot: 'h-1.5 w-1.5' },
    md: { box: 'h-12 w-12', icon: 20, dot: 'h-2 w-2' },
    lg: { box: 'h-16 w-16', icon: 26, dot: 'h-2.5 w-2.5' },
  }[size];

  const content = (
    <div className="flex flex-col items-center gap-4 text-black">
      <style>{`
        @keyframes rt-orbit {
          0%   { transform: rotate(0deg) translateX(18px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(18px) rotate(-360deg); }
        }
        @keyframes rt-orbit-rev {
          0%   { transform: rotate(360deg) translateX(14px) rotate(-360deg); }
          100% { transform: rotate(0deg) translateX(14px) rotate(0deg); }
        }
        @keyframes rt-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.92); }
        }
        @keyframes rt-dash {
          to { stroke-dashoffset: -24; }
        }
        .rt-orbit { animation: rt-orbit 1.6s linear infinite; }
        .rt-orbit-rev { animation: rt-orbit-rev 2.2s linear infinite; }
        .rt-pulse { animation: rt-pulse 1.8s ease-in-out infinite; }
        .rt-dash { stroke-dasharray: 6 6; animation: rt-dash 0.9s linear infinite; }
      `}</style>

      {/* Spinner mark */}
      <div className={`relative ${dims.box} flex items-center justify-center`}>
        {/* Outer dashed route ring */}
        <svg
          viewBox="0 0 64 64"
          className="absolute inset-0 h-full w-full"
          fill="none"
        >
          <circle
            cx="32"
            cy="32"
            r="26"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.15"
          />
          <circle
            cx="32"
            cy="32"
            r="26"
            stroke="currentColor"
            strokeWidth="2"
            className="rt-dash"
            strokeLinecap="round"
          />
        </svg>

        {/* Inner pulsing navigation mark */}
        <span className="relative z-10 inline-flex items-center justify-center rounded-xl bg-black text-white shadow-sm rt-pulse">
          <span className="inline-flex items-center justify-center p-2">
            <Navigation size={dims.icon} />
          </span>
        </span>

        {/* Orbiting dots */}
        <span className="absolute inset-0 flex items-center justify-center">
          <span
            className={`absolute ${dims.dot} rounded-full bg-black rt-orbit`}
          />
          <span
            className={`absolute ${dims.dot} rounded-full bg-black/40 rt-orbit-rev`}
          />
        </span>
      </div>

      {label && (
        <div className="text-center">
          <div className="text-sm font-semibold tracking-tight">{label}</div>
          <div className="mt-1 flex items-center justify-center gap-1">
            <span className="h-1 w-1 rounded-full bg-black animate-bounce [animation-delay:-0.3s]" />
            <span className="h-1 w-1 rounded-full bg-black/60 animate-bounce [animation-delay:-0.15s]" />
            <span className="h-1 w-1 rounded-full bg-black/40 animate-bounce" />
          </div>
        </div>
      )}
    </div>
  );

  if (!fullScreen) return content;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      {content}
    </div>
  );
}