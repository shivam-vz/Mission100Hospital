// ═══════════════════════════════════════════════════
// Mission100 — Main App with Routing
// ═══════════════════════════════════════════════════

import { useMemo, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import AIAssistant from './pages/AIAssistant';
import HealthHub from './pages/HealthHub';
import Prescriptions from './pages/Prescriptions';
import Profile from './pages/Profile';
import WellnessHub from './pages/WellnessHub';
import Fitness from './pages/Fitness';
import Diet from './pages/Diet';
import Happiness from './pages/Happiness';
import Ayurveda from './pages/Ayurveda';
import Longevity from './pages/Longevity';
import MedicalRecords from './pages/MedicalRecords';
import SharedDoctorProfile from './pages/SharedDoctorProfile';
import AppLayout from './components/AppLayout';

// Lazy-load VideoCall to isolate Zoom SDK (depends on React 18, project uses React 19)
const VideoCall = lazy(() => import('./pages/VideoCall'));

// Fallback while lazy chunks load
const PageFallback = () => (
  <div className="phone-frame">
    <div className="loading-screen">
      <div className="spinner" />
      <p>Loading...</p>
    </div>
  </div>
);

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="phone-frame">
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    </div>
  );
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  // Stabilize layout route element so React Router doesn't remount on every re-render
  const appLayout = useMemo(() => <PrivateRoute><AppLayout /></PrivateRoute>, []);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Landing />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/doctors/shared/:token" element={<SharedDoctorProfile />} />

      {/* Protected — inside AppLayout (phone frame with bottom nav) */}
      <Route element={appLayout}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/wellness" element={<WellnessHub />} />
        <Route path="/wellness/fitness" element={<Fitness />} />
        <Route path="/wellness/diet" element={<Diet />} />
        <Route path="/wellness/happiness" element={<Happiness />} />
        <Route path="/wellness/ayurveda" element={<Ayurveda />} />
        <Route path="/wellness/longevity" element={<Longevity />} />
        <Route path="/records" element={<MedicalRecords />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/prescriptions" element={<Prescriptions />} />
        <Route path="/health" element={<HealthHub />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Video Call — full screen, no app shell, lazy-loaded (Zoom SDK isolation) */}
      <Route path="/video-call" element={<PrivateRoute><Suspense fallback={<PageFallback />}><VideoCall /></Suspense></PrivateRoute>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
