import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthUser, TokenResponse } from '@/types/auth';
import { extractUser, isTokenExpired } from '@/utils/jwtUtils';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** True once the persisted store has finished hydrating from localStorage. */
  isHydrated: boolean;

  // Actions
  setTokens: (tokens: TokenResponse) => void;
  clearAuth: () => void;
  updateAccessToken: (accessToken: string) => void;
  _setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isHydrated: false,

      setTokens: (tokens: TokenResponse) => {
        const user = extractUser(tokens.accessToken);
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user,
          isAuthenticated: true,
        });
      },

      updateAccessToken: (accessToken: string) => {
        const user = extractUser(accessToken);
        set({ accessToken, user, isAuthenticated: true });
      },

      clearAuth: () => {
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        });
      },

      _setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: 'zero-auth',
      // Only persist tokens — user is derived from them on hydration
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      // Re-derive user when store hydrates from localStorage
      onRehydrateStorage: () => (state) => {
        if (state) {
          const { accessToken } = state;
          if (accessToken && !isTokenExpired(accessToken)) {
            // Token is still valid — restore user
            const user = extractUser(accessToken);
            state.user = user;
            state.isAuthenticated = !!user;
          } else {
            // Token missing or expired — reset to unauthenticated
            state.accessToken = null;
            state.refreshToken = null;
            state.user = null;
            state.isAuthenticated = false;
          }
          // Signal that hydration is complete
          state._setHydrated();
        }
      },
    }
  )
);
