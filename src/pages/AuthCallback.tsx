import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/useToast';
import { TokenResponse } from '@/types/auth';
import PageLoader from '@/components/ui/PageLoader';

/**
 * Handles the Google OAuth2 callback.
 * Backend redirects here with tokens as query parameters:
 * /auth/callback?accessToken=...&refreshToken=...&accessTokenExpiresAt=...&refreshTokenExpiresAt=...
 * Or with an error:
 * /auth/callback?error=...
 */
export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const { setTokens } = useAuthStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    const error = searchParams.get('error');
    if (error) {
      showToast(decodeURIComponent(error), 'error');
      navigate('/login', { replace: true });
      return;
    }

    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');
    const accessTokenExpiresAt = searchParams.get('accessTokenExpiresAt');
    const refreshTokenExpiresAt = searchParams.get('refreshTokenExpiresAt');

    if (!accessToken || !refreshToken || !accessTokenExpiresAt || !refreshTokenExpiresAt) {
      showToast('فشل التوثيق: بيانات الدخول ناقصة.', 'error');
      navigate('/login', { replace: true });
      return;
    }

    const tokens: TokenResponse = {
      accessToken: decodeURIComponent(accessToken),
      refreshToken: decodeURIComponent(refreshToken),
      accessTokenExpiresAt: decodeURIComponent(accessTokenExpiresAt),
      refreshTokenExpiresAt: decodeURIComponent(refreshTokenExpiresAt),
    };

    // Clear any cached data from a previous user/guest session before
    // applying the new tokens so the app fetches fresh role-appropriate data.
    queryClient.clear();
    setTokens(tokens);
    showToast('أهلاً بيك في ZERO!', 'success');
    navigate('/', { replace: true });
  }, []);

  return <PageLoader />;
}
