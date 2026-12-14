import { Habit, UserProfile } from '../types/habit';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

export interface AuthResponse {
  user: Pick<UserProfile, 'id' | 'name' | 'email'>;
  token: string;
  refreshToken: string;
}

export interface SyncResponse {
  syncedAt: string;
  habits: Habit[];
}

export interface RemoteStatsResponse {
  totalCompletions: number;
  longestStreak: number;
  syncedAt: string;
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => 'Request failed');
    throw new Error(message || `HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}

function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(16);
}

/**
 * Authenticates a user against EXPO_PUBLIC_API_URL when configured,
 * or uses a deterministic offline-first local session when running standalone.
 */
export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  if (API_BASE_URL) {
    return apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  await new Promise((r) => setTimeout(r, 450));
  const nameFromEmail = email.split('@')[0] || 'Habitly User';
  return {
    user: {
      id: `user_${simpleHash(email)}`,
      name: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1),
      email,
    },
    token: `jwt_access_${Date.now()}`,
    refreshToken: `jwt_refresh_${Date.now()}`,
  };
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  if (API_BASE_URL) {
    return apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  }

  await new Promise((r) => setTimeout(r, 500));
  return {
    user: {
      id: `user_${Date.now()}`,
      name,
      email,
    },
    token: `jwt_access_${Date.now()}`,
    refreshToken: `jwt_refresh_${Date.now()}`,
  };
}

export async function syncHabitsWithServer(
  habits: Habit[],
  token: string | null
): Promise<SyncResponse> {
  if (API_BASE_URL && token) {
    return apiFetch<SyncResponse>(
      '/habits/sync',
      {
        method: 'POST',
        body: JSON.stringify({ habits }),
      },
      token
    );
  }

  await new Promise((r) => setTimeout(r, 400));
  return {
    syncedAt: new Date().toISOString(),
    habits,
  };
}

export async function fetchRemoteStats(
  habits: Habit[],
  token: string | null
): Promise<RemoteStatsResponse> {
  if (API_BASE_URL && token) {
    return apiFetch<RemoteStatsResponse>('/habits/stats', { method: 'GET' }, token);
  }

  await new Promise((r) => setTimeout(r, 300));
  const totalCompletions = habits.reduce(
    (sum, h) => sum + Object.values(h.completedDates).reduce((a, b) => a + b, 0),
    0
  );
  return {
    totalCompletions,
    longestStreak: 0,
    syncedAt: new Date().toISOString(),
  };
}
