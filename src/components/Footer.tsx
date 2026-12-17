import { Link } from 'react-router-dom';
import {
  Shield, MapPin, MessageSquare, WifiOff, ArrowUp, Code2,
} from 'lucide-react';

export function Footer() {
  const year = new Date().getFullYear();

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="border-t border-black/10 bg-white text-black mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <span className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-black text-white shadow-sm transition-transform group-hover:scale-105">
                <Shield size={18} />
              </span>
              <span className="text-lg font-bold tracking-tight">RouteTrust</span>
            </Link>
            <p className="text-sm text-black/55 mt-3 max-w-sm leading-relaxed">
              Passenger-first mobility. Choose your driver, agree the route and fare,
              and share your journey securely with the people who matter.
            </p>

            <ul className="mt-5 space-y-2 text-xs text-black/55">
              <li className="flex items-center gap-2">
                <MapPin size={13} className="text-black shrink-0" />
                Transparent route &amp; fare comparison
              </li>
              <li className="flex items-center gap-2">
                <MessageSquare size={13} className="text-black shrink-0" />
                Revocable family share links
              </li>
              <li className="flex items-center gap-2">
                <WifiOff size={13} className="text-black shrink-0" />
                Offline SMS fallback with coordinates
              </li>
            </ul>
          </div>

          {/* Product links */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-black/45 mb-3">
              Product
            </div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/app/plan" className="text-black/65 hover:text-black transition-colors">
                  Plan a journey
                </Link>
              </li>
              <li>
                <Link to="/app/contacts" className="text-black/65 hover:text-black transition-colors">
                  Trusted contacts
                </Link>
              </li>
              <li>
                <Link to="/driver" className="text-black/65 hover:text-black transition-colors">
                  Driver dashboard
                </Link>
              </li>
              <li>
                <Link to="/driver/profile" className="text-black/65 hover:text-black transition-colors">
                  Driver profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Account / Safety links */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-black/45 mb-3">
              Account &amp; safety
            </div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/register" className="text-black/65 hover:text-black transition-colors">
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-black/65 hover:text-black transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <span className="text-black/65">Deviation alerts</span>
              </li>
              <li>
                <span className="text-black/65">Fare agreement lock</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-black/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-black/50">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© {year} RouteTrust. All rights reserved.</span>
            <span className="hidden sm:inline text-black/20">•</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-black/70">
              <Code2 size={13} />
              Developed by <span className="font-bold text-black">RS</span> · Rohit Sawant
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span>Prototype pricing · OSRM estimates</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 text-black/60 hover:text-black transition-colors font-medium cursor-pointer"
            >
              Back to top <ArrowUp size={12} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}