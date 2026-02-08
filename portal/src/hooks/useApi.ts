import { useAuth0 } from '@auth0/auth0-react';
import { useCallback } from 'react';
import { API_BASE_URL, AUTH0_AUDIENCE } from '../lib/constants';

/**
 * Hook that returns an authenticated fetch function.
 * Automatically attaches the Auth0 access token as a Bearer token.
 */
export function useApi() {
  const { getAccessTokenSilently } = useAuth0();

  const call = useCallback(
    async <T = unknown>(
      path: string,
      options?: RequestInit,
    ): Promise<{ data: T; status: number }> => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience: AUTH0_AUDIENCE },
      });

      const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...options?.headers,
        },
      });

      const data = await response.json();
      return { data, status: response.status };
    },
    [getAccessTokenSilently],
  );

  return { call };
}
