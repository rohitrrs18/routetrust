import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ConnectivityBanner } from './ConnectivityBanner';
import { Footer } from './Footer';
import {
  Shield, LogOut, Menu, X, User, Car, MapPin, PlusCircle,
  Users, Settings, ChevronDown,
} from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `text-sm px-3.5 py-2 rounded-xl transition-all duration-150 ${
      isActive
        ? 'bg-black text-white font-semibold shadow-sm'
        : 'text-black/60 hover:text-black hover:bg-black/[0.05] font-medium'
    }`;

  async function handleSignOut() {
    setMenuOpen(false);
    await signOut();
    navigate('/');
  }

  const passengerLinks = [
    { to: '/app', label: 'Dashboard', icon: <User size={15} />, end: true },
    { to: '/app/plan', label: 'Plan', icon: <PlusCircle size={15} /> },
    { to: '/app/contacts', label: 'Contacts', icon: <Users size={15} /> },
  ];

  const driverLinks = [
    { to: '/driver', label: 'Dashboard', icon: <Car size={15} />, end: true },
    { to: '/driver/requests', label: 'Requests', icon: <MapPin size={15} /> },
    { to: '/driver/profile', label: 'Profile', icon: <Settings size={15} /> },
  ];

  const activeLinks = profile?.role === 'driver' ? driverLinks : passengerLinks;

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      <ConnectivityBanner />

      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-black/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2.5 font-semibold group shrink-0"
            >
              <span className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-black text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Shield size={18} />
              </span>
              <span className="text-black text-lg font-bold tracking-tight">
                RouteTrust
              </span>
            </Link>

            {/* Desktop Nav — Role Badge */}
            {profile && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-black/[0.05] text-black/70 ring-1 ring-black/10">
                {profile.role === 'driver' ? <Car size={11} /> : <User size={11} />}
                {profile.role}
              </span>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {profile &&
              activeLinks.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
                  <span className="inline-flex items-center gap-1.5">
                    {l.icon}
                    {l.label}
                  </span>
                </NavLink>
              ))}

            {profile ? (
              <div className="relative ml-3 pl-3 border-l border-black/10">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-black/[0.05] transition-colors"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black text-white text-xs font-bold">
                    {profile.full_name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <span className="text-sm font-medium max-w-[110px] truncate">
                    {profile.full_name?.split(' ')[0]}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`text-black/50 transition-transform ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-black/10 bg-white shadow-lg py-1.5 z-50">
                      <div className="px-3.5 py-2 border-b border-black/5 mb-1">
                        <div className="text-xs font-semibold truncate">
                          {profile.full_name}
                        </div>
                        <div className="text-[11px] text-black/50 capitalize mt-0.5">
                          {profile.role} account
                        </div>
                      </div>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-3.5 py-2 text-sm text-black/70 hover:text-black hover:bg-black/[0.04] flex items-center gap-2 transition-colors"
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <NavLink to="/login" className={linkCls}>
                  Sign in
                </NavLink>
                <NavLink
                  to="/register"
                  className="text-sm px-4 py-2 rounded-xl font-semibold text-white bg-black hover:bg-black/85 shadow-sm transition-colors"
                >
                  Create account
                </NavLink>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-black/10 hover:bg-black/[0.04] transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-black/10 bg-white px-4 py-4 space-y-2">
            {profile ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2.5 mb-2 rounded-xl bg-black/[0.03]">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white font-bold text-sm">
                    {profile.full_name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {profile.full_name}
                    </div>
                    <div className="text-xs text-black/50 capitalize">
                      {profile.role} account
                    </div>
                  </div>
                </div>

                {activeLinks.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-black text-white'
                          : 'text-black/70 hover:bg-black/[0.04]'
                      }`
                    }
                  >
                    {l.icon}
                    {l.label}
                  </NavLink>
                ))}

                <div className="pt-2 mt-2 border-t border-black/10">
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-black/70 hover:text-black hover:bg-black/[0.04] transition-colors"
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2 pt-1">
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-black/70 hover:bg-black/[0.04]"
                >
                  Sign in
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center px-4 py-2.5 rounded-xl font-semibold text-white bg-black hover:bg-black/85"
                >
                  Create account
                </NavLink>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 relative">{children}</main>

      <Footer />
    </div>
  );
}