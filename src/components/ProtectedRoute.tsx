import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Spinner } from './Spinner';

export function ProtectedRoute({
  children, role,
}: { children: React.ReactNode; role?: 'passenger' | 'driver' }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="p-8"><Spinner label="Checking session…" /></div>;
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (role && profile?.role !== role) {
    return <Navigate to={profile?.role === 'driver' ? '/driver' : '/app'} replace />;
  }
  return <>{children}</>;
}