import { Link } from 'react-router-dom';
import {
  ShieldCheck, Route, Users, MapPin, MessageSquare, WifiOff,
  ArrowRight, Sparkles, Check, Star, Lock,
} from 'lucide-react';

const FEATURES = [
  {
    icon: <Route size={20} />,
    title: 'Compare routes',
    text: 'See distance, time and estimated fare before you book.',
  },
  {
    icon: <Users size={20} />,
    title: 'Choose your driver',
    text: 'Review real profiles, vehicles and ratings.',
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Agree the fare',
    text: 'Both sides confirm the same numbers. No silent changes.',
  },
  {
    icon: <MapPin size={20} />,
    title: 'Family sharing',
    text: 'Send a secure link. Revoke anytime.',
  },
  {
    icon: <MessageSquare size={20} />,
    title: 'Offline SMS',
    text: 'Generate an SMS with your coordinates when data is unavailable.',
  },
  {
    icon: <WifiOff size={20} />,
    title: 'Deviation alerts',
    text: 'Warnings if the vehicle leaves the agreed route.',
    highlight: true,
  },
];

export default function Landing() {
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

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase mb-6 text-black bg-white ring-1 ring-black/15 shadow-sm">
              <Sparkles size={13} />
              Passenger-first mobility
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.05] tracking-tight">
              You choose the driver,
              <br />
              <span className="text-black/40">
                the route, and the fare.
              </span>
            </h1>

            <p className="text-black/60 mt-6 text-lg leading-relaxed max-w-lg">
              RouteTrust gives passengers control of the journey before and during travel —
              transparent fares, verified drivers, and family sharing that keeps everyone informed.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-black hover:bg-black/85 transition-all duration-200 shadow-sm hover:-translate-y-0.5"
              >
                <span>Create account</span>
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center px-6 py-3.5 rounded-xl border border-black/15 bg-white text-black font-semibold hover:bg-black/[0.04] hover:border-black/30 transition-all duration-200"
              >
                Sign in
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-3 max-w-md">
              {[
                { k: '100%', v: 'Fare transparency' },
                { k: '24/7', v: 'Family visibility' },
                { k: 'SMS', v: 'Offline fallback' },
              ].map((s) => (
                <div key={s.v} className="rounded-xl border border-black/10 bg-white px-3 py-3">
                  <dt className="text-lg font-bold text-black">{s.k}</dt>
                  <dd className="text-[10px] uppercase tracking-wide text-black/50 mt-0.5 leading-snug">
                    {s.v}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="text-xs text-black/45 mt-6 flex items-start gap-2 max-w-md">
              <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" />
              Prototype pricing model. Route estimates via OSRM public server — not live traffic.
            </p>
          </div>

          {/* Right — feature grid */}
          <div id="features" className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
            {FEATURES.map((f) => (
              <Feature key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section id="trust" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-2xl border border-black/10 bg-white shadow-sm p-6 sm:p-8">
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: <Lock size={18} />,
                title: 'Verified drivers',
                text: 'Profiles and vehicles reviewed before they can accept a trip.',
              },
              {
                icon: <ShieldCheck size={18} />,
                title: 'Locked fare agreement',
                text: 'Both sides confirm identical numbers — changes require consent.',
              },
              {
                icon: <Star size={18} />,
                title: 'Rated by passengers',
                text: 'Real ratings help you pick who you travel with.',
              },
            ].map((t) => (
              <div key={t.title} className="flex gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black text-white">
                  {t.icon}
                </span>
                <div>
                  <div className="font-semibold text-black text-sm">{t.title}</div>
                  <p className="text-sm text-black/55 mt-1 leading-relaxed">{t.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How RouteTrust works</h2>
          <p className="text-black/55 mt-3">
            Three steps from search to arrival — with control staying in your hands.
          </p>
        </div>

        <ol className="grid sm:grid-cols-3 gap-4">
          {[
            { n: '01', t: 'Compare routes', d: 'Enter your trip and compare distance, time, and estimated fare.' },
            { n: '02', t: 'Pick your driver', d: 'Review verified profiles, vehicles, and ratings before confirming.' },
            { n: '03', t: 'Share & travel', d: 'Agree the fare, then share a secure live link with family.' },
          ].map((s) => (
            <li
              key={s.n}
              className="relative rounded-2xl border border-black/10 bg-white p-6 shadow-sm hover:shadow-md hover:border-black/25 hover:-translate-y-1 transition-all duration-200"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black text-white text-xs font-bold">
                {s.n}
              </span>
              <h3 className="font-semibold mt-3">{s.t}</h3>
              <p className="text-sm text-black/55 mt-1.5 leading-relaxed">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-black px-6 sm:px-12 py-12 sm:py-16 text-white shadow-xl">
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8">
            <div className="max-w-lg">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Take control of your next journey.
              </h2>
              <p className="text-white/70 mt-3 leading-relaxed">
                Create an account to compare routes, choose your driver, and agree the fare
                before you move.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-white/80">
                {['No hidden fare changes', 'Revocable family links', 'Offline SMS fallback'].map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <Check size={15} className="text-white" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 w-full sm:w-auto">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-white text-black hover:bg-white/90 transition-all hover:-translate-y-0.5"
              >
                Create account
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold border border-white/25 bg-transparent text-white hover:bg-white/10 transition-all"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Feature({
  icon,
  title,
  text,
  highlight = false,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`group relative rounded-2xl p-5 overflow-hidden border transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
        highlight
          ? 'border-black bg-black text-white shadow-lg'
          : 'border-black/10 bg-white hover:border-black/30'
      }`}
    >
      <div className="relative z-10">
        <div
          className={`inline-flex items-center justify-center h-10 w-10 rounded-xl mb-3 transition-transform duration-200 group-hover:scale-105 ${
            highlight
              ? 'bg-white text-black'
              : 'bg-black text-white'
          }`}
        >
          {icon}
        </div>
        <div className={`font-semibold ${highlight ? 'text-white' : 'text-black'}`}>
          {title}
        </div>
        <p className={`text-sm mt-1.5 leading-relaxed ${highlight ? 'text-white/75' : 'text-black/55'}`}>
          {text}
        </p>
      </div>
    </div>
  );
}