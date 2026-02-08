import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';

export default function Callback() {
  const { isLoading, isAuthenticated, error } = useAuth0();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-border border-t-primary" />
          <span className="text-sm text-text-muted">Authenticating...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-bg">
        <div className="rounded-xl border border-danger/30 bg-danger/5 px-6 py-4 text-center">
          <p className="text-sm font-medium text-danger">Authentication Error</p>
          <p className="mt-1 text-xs text-text-muted">{error.message}</p>
        </div>
        <a href="/login" className="text-sm text-primary-light underline underline-offset-2 hover:text-accent-light">
          Back to login
        </a>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}
