import { Link } from 'react-router-dom';
import { Plug, Bot, BarChart3, Activity, Zap, Clock, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import StatCard from '../components/ui/StatCard';

// Mock data — will be replaced with API calls
const recentRuns = [
  { id: '1', status: 'completed', repos: 'myorg/platform', docs: 14, duration: '6m 23s', time: '2 hours ago' },
  { id: '2', status: 'completed', repos: 'myorg/auth-service', docs: 8, duration: '3m 47s', time: '1 day ago' },
  { id: '3', status: 'running', repos: 'myorg/payment-api', docs: 3, duration: '2m 11s', time: 'now' },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
        <p className="mt-1 text-sm text-text-muted">Monitor your architecture documentation at a glance.</p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Integrations"
          value={5}
          subtitle="3 repos, 1 cloud, 1 destination"
          icon={<Plug size={20} />}
        />
        <StatCard
          label="Bot Status"
          value="Running"
          subtitle="Scanning myorg/payment-api"
          icon={<Bot size={20} />}
        />
        <StatCard
          label="Token Credits Used"
          value="32,450"
          subtitle="of 200,000 this month"
          icon={<BarChart3 size={20} />}
          trend={{ value: '16.2%', positive: false }}
        />
        <StatCard
          label="Docs Generated"
          value={127}
          subtitle="This month"
          icon={<Activity size={20} />}
          trend={{ value: '23%', positive: true }}
        />
      </div>

      {/* Quick actions + Recent runs */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick actions */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">Quick Actions</h3>
          <Link
            to="/bot"
            className="flex items-center gap-3 rounded-xl border border-border bg-bg-card p-4 transition-all hover:border-primary/50 hover:bg-bg-card-hover"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
              <Zap size={20} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">Launch Bot</p>
              <p className="text-xs text-text-dim">Start a new architecture scan</p>
            </div>
            <ArrowRight size={16} className="text-text-dim" />
          </Link>
          <Link
            to="/integrations"
            className="flex items-center gap-3 rounded-xl border border-border bg-bg-card p-4 transition-all hover:border-border-light hover:bg-bg-card-hover"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary-light">
              <Plug size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">Add Integration</p>
              <p className="text-xs text-text-dim">Connect repos & cloud accounts</p>
            </div>
            <ArrowRight size={16} className="text-text-dim" />
          </Link>
          <Link
            to="/usage"
            className="flex items-center gap-3 rounded-xl border border-border bg-bg-card p-4 transition-all hover:border-border-light hover:bg-bg-card-hover"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary-light">
              <BarChart3 size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">View Usage</p>
              <p className="text-xs text-text-dim">Token credits & billing</p>
            </div>
            <ArrowRight size={16} className="text-text-dim" />
          </Link>
        </div>

        {/* Recent bot runs */}
        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold text-text-muted uppercase tracking-wider">Recent Bot Runs</h3>
          <div className="rounded-xl border border-border bg-bg-card">
            <div className="divide-y divide-border">
              {recentRuns.map((run) => (
                <div key={run.id} className="flex items-center gap-4 px-5 py-4">
                  {run.status === 'completed' ? (
                    <CheckCircle2 size={18} className="shrink-0 text-success" />
                  ) : run.status === 'running' ? (
                    <div className="relative shrink-0">
                      <div className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                    </div>
                  ) : (
                    <AlertCircle size={18} className="shrink-0 text-warning" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      <code className="rounded bg-primary/10 px-1.5 py-0.5 text-xs font-mono text-primary-light">
                        {run.repos}
                      </code>
                    </p>
                    <p className="mt-0.5 text-xs text-text-dim">
                      {run.docs} docs generated &middot; {run.duration}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        run.status === 'completed'
                          ? 'bg-success/10 text-success'
                          : run.status === 'running'
                            ? 'bg-primary/10 text-primary-light'
                            : 'bg-warning/10 text-warning'
                      }`}
                    >
                      {run.status}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-text-dim">
                      <Clock size={12} />
                      {run.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
