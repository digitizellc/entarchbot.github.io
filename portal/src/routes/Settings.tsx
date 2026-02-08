import { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Building2, Users, Bell, Key, Shield, Save } from 'lucide-react';

export default function Settings() {
  const { user } = useAuth0();
  const [orgName, setOrgName] = useState('Acme Corp');
  const [teamSize, setTeamSize] = useState('50-200');
  const [notifications, setNotifications] = useState({
    botComplete: true,
    overage: true,
    integrationError: true,
    weeklyDigest: false,
  });

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="mt-1 text-sm text-text-muted">Manage your organization, team, and preferences.</p>
      </div>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Building2 size={18} className="text-cta" aria-hidden />
          Organization
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="org-name" className="mb-1.5 block text-xs font-medium text-text-muted">Organization Name</label>
            <input
              id="org-name"
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-text outline-none transition-colors duration-200 focus:border-cta focus:ring-2 focus:ring-cta/20"
            />
          </div>
          <div>
            <label htmlFor="team-size" className="mb-1.5 block text-xs font-medium text-text-muted">Team Size</label>
            <select
              id="team-size"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-text outline-none transition-colors duration-200 focus:border-cta focus:ring-2 focus:ring-cta/20"
            >
              <option value="50-200">50 — 200 employees</option>
              <option value="200-500">200 — 500 employees</option>
              <option value="500-1000">500 — 1,000 employees</option>
              <option value="1000+">1,000+ employees</option>
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Users size={18} className="text-cta" aria-hidden />
          Your Profile
        </div>
        <div className="mt-4 flex items-center gap-4">
          {user?.picture ? (
            <img src={user.picture} alt="" className="h-14 w-14 rounded-full" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cta/20 text-lg font-bold text-cta">
              {user?.name?.charAt(0) || 'U'}
            </div>
          )}
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-text-muted">{user?.email}</p>
            <p className="text-xs text-text-dim">Managed by Auth0 — update via your identity provider</p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Bell size={18} className="text-cta" aria-hidden />
          Notifications
        </div>
        <div className="mt-4 space-y-3">
          {[
            { key: 'botComplete', label: 'Bot run completed', desc: 'Get notified when a scan finishes' },
            { key: 'overage', label: 'Token overage alert', desc: 'Warn when credits exceed 80% of plan' },
            { key: 'integrationError', label: 'Integration errors', desc: 'Alert on credential expiry or sync failures' },
            { key: 'weeklyDigest', label: 'Weekly digest', desc: 'Summary of docs generated and usage stats' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-text-dim">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setNotifications((prev) => ({
                    ...prev,
                    [item.key]: !prev[item.key as keyof typeof prev],
                  }))
                }
                className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors duration-200 ${
                  notifications[item.key as keyof typeof notifications] ? 'bg-cta' : 'bg-border-light'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-200 ${
                    notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Key size={18} className="text-cta" aria-hidden />
          API Keys
        </div>
        <p className="mt-2 text-xs text-text-dim">Generate API keys for programmatic access to EntArchBot.</p>
        <button
          type="button"
          className="mt-4 flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-muted transition-colors duration-200 hover:border-border-light hover:text-text"
        >
          <Key size={14} aria-hidden />
          Generate New Key
        </button>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Shield size={18} className="text-cta" aria-hidden />
          Audit Log
        </div>
        <p className="mt-2 text-xs text-text-dim">
          HIPAA-compliant activity log. All user actions are recorded and retained for 6 years.
        </p>
        <div className="mt-4 divide-y divide-border rounded-lg border border-border">
          {[
            { action: 'Bot launched', user: user?.email, time: '2 hours ago' },
            { action: 'Integration connected: GitHub', user: user?.email, time: '1 day ago' },
            { action: 'Credentials updated: AWS', user: user?.email, time: '3 days ago' },
            { action: 'User signed in', user: user?.email, time: '3 days ago' },
          ].map((entry, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-2.5">
              <div>
                <p className="text-sm">{entry.action}</p>
                <p className="text-[11px] text-text-dim">{entry.user}</p>
              </div>
              <span className="text-xs text-text-dim">{entry.time}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-cta px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-cta/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-cta/30"
        >
          <Save size={16} aria-hidden />
          Save Changes
        </button>
      </div>
    </div>
  );
}
