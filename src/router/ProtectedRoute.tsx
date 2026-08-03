import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import PageLoader from '@/components/ui/PageLoader';

export default function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  // Wait for Zustand persist to finish rehydrating from localStorage.
  // Without this, the store briefly reads isAuthenticated = false even for
  // valid sessions, causing a flash redirect to /login.
  if (!isHydrated) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
