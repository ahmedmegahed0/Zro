import axiosClient from './axiosClient';
import { API_BASE_URL } from './apiConfig';
import { TokenResponse } from '@/types/auth';

// POST /api/Auth/send-verification-code
export async function sendOtp(email: string): Promise<{ message: string }> {
  const { data } = await axiosClient.post('/Auth/send-verification-code', { email });
  return data;
}

// POST /api/Auth/verify-code
export async function verifyOtp(email: string, code: string): Promise<TokenResponse> {
  const { data } = await axiosClient.post('/Auth/verify-code', { email, code });
  return data;
}

// POST /api/Auth/refresh-token
export async function refreshToken(refreshToken: string): Promise<TokenResponse> {
  const { data } = await axiosClient.post('/Auth/refresh-token', { refreshToken });
  return data;
}

// POST /api/Auth/revoke-refresh
export async function revokeRefreshToken(refreshToken: string): Promise<{ message: string }> {
  const { data } = await axiosClient.post('/Auth/revoke-refresh', { refreshToken });
  return data;
}

// POST /api/Auth/logout  (requires valid JWT — interceptor adds it)
export async function logout(): Promise<{ message: string }> {
  const { data } = await axiosClient.post('/Auth/logout');
  return data;
}

// Google login — browser redirect (not axios)
// returnUrl must be in backend AllowedBaseUrls list
export function initiateGoogleLogin(returnUrl: string): void {
  const encoded = encodeURIComponent(returnUrl);
  window.location.href = `${API_BASE_URL}/Auth/google-login?returnUrl=${encoded}`;
}
