// ─── Runtime configuration ──────────────────────────────────────
// "Build once, deploy many" — config is loaded at runtime from /config.js
// which sets window.__ENV__. For local dev, falls back to import.meta.env.
// ────────────────────────────────────────────────────────────────

interface RuntimeEnv {
  VITE_AUTH0_DOMAIN?: string;
  VITE_AUTH0_CLIENT_ID?: string;
  VITE_AUTH0_AUDIENCE?: string;
  VITE_AUTH0_CALLBACK_URL?: string;
  VITE_API_BASE_URL?: string;
}

declare global {
  interface Window {
    __ENV__?: RuntimeEnv;
  }
}

function env(key: keyof RuntimeEnv, fallback: string): string {
  // 1. Runtime config (deployed /config.js)
  if (window.__ENV__?.[key]) return window.__ENV__[key];
  // 2. Vite dev-time env (import.meta.env) — only works during `vite dev`
  if (import.meta.env[key]) return import.meta.env[key] as string;
  // 3. Hardcoded fallback
  return fallback;
}

// Auth0 configuration
export const AUTH0_DOMAIN = env('VITE_AUTH0_DOMAIN', 'auth.entarchbot.com');
export const AUTH0_CLIENT_ID = env('VITE_AUTH0_CLIENT_ID', '');
export const AUTH0_AUDIENCE = env('VITE_AUTH0_AUDIENCE', 'https://api.entarchbot.com');
export const AUTH0_CALLBACK_URL = env('VITE_AUTH0_CALLBACK_URL', window.location.origin);

// API configuration
export const API_BASE_URL = env('VITE_API_BASE_URL', 'https://api.entarchbot.com');

// App
export const APP_NAME = 'EntArchBot';

// Navigation items for the sidebar
export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Integrations', path: '/integrations', icon: 'Plug' },
  { label: 'Bot', path: '/bot', icon: 'Bot' },
  { label: 'Usage', path: '/usage', icon: 'BarChart3' },
  { label: 'Settings', path: '/settings', icon: 'Settings' },
] as const;
