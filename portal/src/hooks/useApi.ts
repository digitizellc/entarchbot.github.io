import { useAuth0 } from '@auth0/auth0-react';
import { useCallback } from 'react';
import { API_BASE_URL, AUTH0_AUDIENCE } from '../lib/constants';

/**
 * Structured API error with status code and server message.
 */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Hook that returns an authenticated fetch function.
 * Automatically attaches the Auth0 access token as a Bearer token.
 * Throws ApiError on non-2xx responses.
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

      let data: T;
      try {
        data = await response.json();
      } catch {
        data = {} as T;
      }

      if (!response.ok) {
        const msg =
          (data && typeof data === 'object' && 'error' in data && typeof (data as Record<string, unknown>).error === 'string')
            ? (data as Record<string, unknown>).error as string
            : `Request failed (${response.status})`;
        throw new ApiError(response.status, msg);
      }

      return { data, status: response.status };
    },
    [getAccessTokenSilently],
  );

  return { call };
}
