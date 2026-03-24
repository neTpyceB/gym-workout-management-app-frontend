import { env } from '../../shared/config/env';
import type { AuthenticatedUser } from './auth-store';

type MeResponse = {
  user: AuthenticatedUser;
};

export async function fetchCurrentUser(token: string): Promise<AuthenticatedUser> {
  const response = await fetch(`${env.apiBaseUrl}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Unable to load the authenticated user.');
  }

  const body = (await response.json()) as MeResponse;
  return body.user;
}
