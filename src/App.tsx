import { useEffect, useRef } from 'react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/hooks/useToast';
import AppErrorBoundary from '@/components/ui/AppErrorBoundary';
import AppRouter from '@/router/AppRouter';
import { useAuthStore } from '@/store/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      // Keep cached data in memory for 10 minutes after component unmounts
      gcTime: 10 * 60 * 1000,
      // Treat data as fresh for 2 minutes by default
      staleTime: 2 * 60 * 1000,
    },
  },
});

/**
 * Inner component that has access to React Router's navigate hook.
 * Handles global auth events (e.g., from the axios 401 interceptor) and
 * clears the query cache whenever the active user identity changes.
 */
function AuthEventHandler() {
  const navigate = useNavigate();
  const { clearAuth, user } = useAuthStore();
  // Track the previous userId so we can detect an actual identity change
  const prevUserIdRef = useRef<string | null | undefined>(user?.userId);

  // Listen for the 'auth:logout' event dispatched by the axios interceptor
  // when a token refresh fails. This avoids a hard page reload.
  useEffect(() => {
    function onAuthLogout() {
      clearAuth();
      queryClient.clear();
      navigate('/login', { replace: true });
    }

    window.addEventListener('auth:logout', onAuthLogout);
    return () => window.removeEventListener('auth:logout', onAuthLogout);
  }, [clearAuth, navigate]);

  // Clear query cache whenever the active user identity changes.
  // This prevents a guest from seeing an admin's cached product list,
  // or an admin from seeing a previous guest's filtered-products cache.
  useEffect(() => {
    const unsubscribe = useAuthStore.subscribe((state) => {
      const currentUserId = state.user?.userId ?? null;
      const prevUserId = prevUserIdRef.current ?? null;

      if (currentUserId !== prevUserId) {
        prevUserIdRef.current = currentUserId;
        // Wipe all cached query data so components re-fetch fresh data
        // appropriate for the new user role (or guest state).
        queryClient.clear();
      }
    });

    return unsubscribe;
  }, []);

  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastProvider>
          <AppErrorBoundary>
            <AuthEventHandler />
            <AppRouter />
          </AppErrorBoundary>
        </ToastProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
