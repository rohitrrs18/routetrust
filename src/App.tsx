import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { EnvErrorScreen } from './components/EnvErrorScreen';
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import PassengerDashboard from './pages/passenger/Dashboard';
import PlanJourney from './pages/passenger/PlanJourney';
import SelectDriver from './pages/passenger/SelectDriver';
import Agreement from './pages/passenger/Agreement';
import JourneyTracking from './pages/passenger/JourneyTracking';
import SavedLocations from './pages/passenger/SavedLocations';
import TrustedContacts from './pages/passenger/TrustedContacts';
import DriverProfilePublic from './pages/passenger/DriverProfilePublic';
import DriverDashboard from './pages/driver/Dashboard';
import DriverProfilePage from './pages/driver/Profile';
import DriverRequests from './pages/driver/Requests';
import SharedJourney from './pages/shared/SharedJourney';
import { useAuth } from './hooks/useAuth';

function HomeRedirect() {
  const { profile, loading } = useAuth();
  if (loading) return null;
  if (!profile) return <Landing />;
  return <Navigate to={profile.role === 'driver' ? '/driver' : '/app'} replace />;
}

export default function App() {
  const { envError } = useAuth();
  if (envError) return <EnvErrorScreen message={envError} />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/share/:token" element={<SharedJourney />} />
        <Route path="/driver-public/:id" element={<DriverProfilePublic />} />
        <Route path="/app" element={<ProtectedRoute role="passenger"><PassengerDashboard /></ProtectedRoute>} />
        <Route path="/app/plan" element={<ProtectedRoute role="passenger"><PlanJourney /></ProtectedRoute>} />
        <Route path="/app/select-driver" element={<ProtectedRoute role="passenger"><SelectDriver /></ProtectedRoute>} />
        <Route path="/app/agreement/:id" element={<ProtectedRoute role="passenger"><Agreement /></ProtectedRoute>} />
        <Route path="/app/journey/:id" element={<ProtectedRoute><JourneyTracking /></ProtectedRoute>} />
        <Route path="/app/locations" element={<ProtectedRoute role="passenger"><SavedLocations /></ProtectedRoute>} />
        <Route path="/app/contacts" element={<ProtectedRoute role="passenger"><TrustedContacts /></ProtectedRoute>} />
        <Route path="/driver" element={<ProtectedRoute role="driver"><DriverDashboard /></ProtectedRoute>} />
        <Route path="/driver/profile" element={<ProtectedRoute role="driver"><DriverProfilePage /></ProtectedRoute>} />
        <Route path="/driver/requests" element={<ProtectedRoute role="driver"><DriverRequests /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}