import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';
import { APP_NAME } from '../lib/constants';

export default function Login() {
  const { loginWithRedirect, isAuthenticated } = useAuth0();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4">
      {/* Grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at 50% 50%, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, black 30%, transparent 75%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/25">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <path d="M9 11h14M9 16h10M9 21h14" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="23" cy="16" r="3" fill="#fff" opacity=".85" />
            </svg>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">{APP_NAME}</h1>
            <p className="mt-1 text-sm text-text-muted">Autonomous enterprise architecture documentation</p>
          </div>
        </div>

        {/* Login card */}
        <div className="rounded-2xl border border-border bg-bg-card p-8">
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-lg font-semibold">Welcome back</h2>
              <p className="mt-1 text-sm text-text-muted">Sign in to access your dashboard</p>
            </div>

            <button
              onClick={() => loginWithRedirect()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30"
            >
              Sign In
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-bg-card px-3 text-text-dim">or</span>
              </div>
            </div>

            <button
              onClick={() => loginWithRedirect({ authorizationParams: { screen_hint: 'signup' } })}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-border-light px-4 py-3 text-sm font-semibold text-text transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary-light"
            >
              Create Account
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-text-dim">
            Built for teams of 50+ employees. By signing in you agree to our{' '}
            <a href="#" className="text-primary-light underline underline-offset-2 hover:text-accent-light">
              Terms
            </a>{' '}
            and{' '}
            <a href="#" className="text-primary-light underline underline-offset-2 hover:text-accent-light">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
