import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { AUTH0_AUDIENCE } from '../lib/constants';

interface LogLine {
  time: string;
  msg: string;
  type: 'cmd' | 'info' | 'success' | 'error' | 'warning';
}

/**
 * Hook for real-time bot log streaming via WebSocket.
 * Authenticates with Auth0 token as a query parameter.
 */
export function useWebSocket(wsUrl: string | null) {
  const { getAccessTokenSilently } = useAuth0();
  const wsRef = useRef<WebSocket | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [connected, setConnected] = useState(false);

  const connect = useCallback(async () => {
    if (!wsUrl) return;

    try {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience: AUTH0_AUDIENCE },
      });

      const ws = new WebSocket(`${wsUrl}?token=${token}`);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);
      ws.onclose = () => setConnected(false);
      ws.onerror = () => setConnected(false);
      ws.onmessage = (event) => {
        try {
          const line: LogLine = JSON.parse(event.data);
          setLogs((prev) => [...prev, line]);
        } catch {
          // Plain text fallback
          setLogs((prev) => [...prev, { time: new Date().toISOString(), msg: event.data, type: 'info' }]);
        }
      };
    } catch (err) {
      console.error('WebSocket auth error:', err);
    }
  }, [wsUrl, getAccessTokenSilently]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    setConnected(false);
  }, []);

  const clearLogs = useCallback(() => setLogs([]), []);

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  return { logs, connected, connect, disconnect, clearLogs };
}
