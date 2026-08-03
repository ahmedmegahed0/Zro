import { JwtPayload, AuthUser } from '@/types/auth';
import { jwtDecode } from 'jwt-decode';

export function decodeToken(token: string): JwtPayload | null {
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return null;
  }
}

function normalizeRoles(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((entry) => normalizeRoles(entry));
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((role) => role.trim())
      .filter(Boolean);
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (typeof record.value === 'string') {
      return normalizeRoles(record.value);
    }
    if (typeof record.name === 'string') {
      return normalizeRoles(record.name);
    }
    if (typeof record.role === 'string') {
      return normalizeRoles(record.role);
    }
  }

  return [];
}

function isAdminRole(role: string): boolean {
  const normalized = role.toLowerCase();
  return normalized === 'admin' || normalized === 'administrator' || normalized === 'role_admin' || normalized === 'role_administrator' || normalized.includes('admin');
}

export function extractUser(token: string): AuthUser | null {
  const payload = decodeToken(token);
  if (!payload) return null;

  const payloadRecord = payload as unknown as Record<string, unknown>;
  const roleSources = [
    payload.role,
    payload.roles,
    payloadRecord['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
    payloadRecord['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role'],
    payloadRecord.isAdmin,
    payloadRecord.is_admin,
  ];

  const roles = roleSources.flatMap((source) => normalizeRoles(source));
  const uniqueRoles = Array.from(new Set(roles));

  return {
    userId: payload.sub,
    email: payload.email,
    fullName: payload.name ?? payload.email,
    roles: uniqueRoles,
    isAdmin: uniqueRoles.some(isAdminRole),
  };
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeToken(token);
  if (!payload) return true;
  // subtract 30 seconds for clock skew
  return payload.exp * 1000 < Date.now() - 30_000;
}
