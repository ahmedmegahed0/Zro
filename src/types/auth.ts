// Matches backend TokenResponseDTO
export interface TokenResponse {
  accessToken: string;
  accessTokenExpiresAt: string; // ISO datetime string
  refreshToken: string;
  refreshTokenExpiresAt: string; // ISO datetime string
}

// Decoded JWT payload claims (subset used by frontend)
export interface JwtPayload {
  sub: string;        // userId
  email: string;
  name?: string;
  role?: string | string[];
  roles?: string | string[];
  exp: number;
  iss: string;
  aud: string;
}

// Auth state stored in Zustand
export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  roles: string[];
  isAdmin: boolean;
}
