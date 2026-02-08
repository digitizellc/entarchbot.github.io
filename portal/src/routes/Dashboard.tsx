import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plug, Bot, BarChart3, Activity, Zap, Clock, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import { useApi } from '../hooks/useApi';

interface BotRun {
  PK: string;
  SK: string;
  status: string;
  outputRepo: string;
  outputBranch: string;
  tokensUsed: number;
  docsGenerated: number;
  createdAt: string;
  updatedAt: string;
}

interface BotStatusResponse {
  status: string;
  run: BotRun | null;
}

interface UsageSummary {
  tokensUsed: number;
  tokensIncluded: number;
  overageTokens: number;
  overageCost: number;
  plan: string;
  planCost: number;
  overageRate: number;
}

interface IntegrationItem {
  PK: string;
  SK: string;
  type: string;
  name: string;
  status: string;
  createdAt: string;
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatDuration(start: string, end: string): string {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}m ${s}s`;
}

export default function Dashboard() {
  const { call } = useApi();
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [botStatus, setBotStatus] = useState<BotStatusResponse | null>(null);
  const [recentRuns, setRecentRuns] = useState<BotRun[]>([]);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const errs: string[] = [];
      const [statusRes, historyRes, usageRes, integrationsRes] = await Promise.allSettled([
        call<BotStatusResponse>('/bot/status'),
        call<{ runs: BotRun[] }>('/bot/history'),
        call<{ usage: UsageSummary }>('/usage/summary'),
        call<{ integrations: IntegrationItem[] }>('/integrations'),
      ]);
      if (statusRes.status === 'fulfilled') setBotStatus(statusRes.value.data);
      else errs.push(`Bot status: ${statusRes.reason instanceof Error ? statusRes.reason.message : 'Failed to load'}`);
      if (historyRes.status === 'fulfilled') setRecentRuns(historyRes.value.data.runs.slice(0, 5));
      else errs.push(`Run history: ${historyRes.reason instanceof Error ? historyRes.reason.message : 'Failed to load'}`);
      if (usageRes.status === 'fulfilled') setUsage(usageRes.value.data.usage);
      else errs.push(`Usage: ${usageRes.reason instanceof Error ? usageRes.reason.message : 'Failed to load'}`);
      if (integrationsRes.status === 'fulfilled') setIntegrations(integrationsRes.value.data.integrations);
      else errs.push(`Integrations: ${integrationsRes.reason instanceof Error ? integrationsRes.reason.message : 'Failed to load'}`);
      setErrors(errs);
      setLoading(false);
    }
    load();
  }, [call]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-primary" />
      </div>
    );
  }

  const activeIntegrations = integrations.filter((i) => i.status === 'connected').length;
  const totalDocs = recentRuns.reduce((sum, r) => sum + (r.docsGenerated ?? 0), 0);

  const botStatusLabel = botStatus?.status === 'running'
    ? 'Running'
    : botStatus?.status === 'queued'
      ? 'Queued'
      : 'Idle';

  const botSubtitle = botStatus?.run?.outputRepo
    ? `${botStatus.status === 'running' ? 'Scanning' : 'Last repo:'} ${botStatus.run.outputRepo}`
    : 'No recent runs';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
        <p className="mt-1 text-sm text-text-muted">Monitor your architecture documentation at a glance.</p>
      </div>

      {errors.length > 0 && (
        <div className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          <p className="font-medium">Some data failed to load:</p>
          <ul className="mt-1 list-disc pl-5 text-xs">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Integrations"
          value={activeIntegrations}
          subtitle={`${integrations.length} total configured`}
          icon={<Plug size={20} />}
        />
        <StatCard
          label="Bot Status"
          value={botStatusLabel}
          subtitle={botSubtitle}
          icon={<Bot size={20} />}
        />
        <StatCard
          label="Token Credits Used"
          value={usage ? usage.tokensUsed.toLocaleString() : '—'}
          subtitle={usage ? `of ${usage.tokensIncluded.toLocaleString()} this month` : '—'}
          icon={<BarChart3 size={20} />}
        />
        <StatCard
          label="Docs Generated"
          value={totalDocs}
          subtitle="Recent runs"
          icon={<Activity size={20} />}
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
              {recentRuns.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-text-dim">
                  No bot runs yet. Launch your first scan from the Bot page.
                </div>
              ) : (
                recentRuns.map((run) => {
                  const runStatus = run.status as string;
                  return (
                    <div key={run.SK} className="flex items-center gap-4 px-5 py-4">
                      {runStatus === 'complete' ? (
                        <CheckCircle2 size={18} className="shrink-0 text-success" />
                      ) : runStatus === 'running' ? (
                        <div className="relative shrink-0">
                          <div className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                        </div>
                      ) : runStatus === 'failed' ? (
                        <AlertCircle size={18} className="shrink-0 text-danger" />
                      ) : (
                        <AlertCircle size={18} className="shrink-0 text-warning" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">
                          <code className="rounded bg-primary/10 px-1.5 py-0.5 text-xs font-mono text-primary-light">
                            {run.outputRepo}
                          </code>
                        </p>
                        <p className="mt-0.5 text-xs text-text-dim">
                          {run.docsGenerated} docs generated &middot; {run.tokensUsed.toLocaleString()} tokens
                          {run.updatedAt && run.createdAt && runStatus === 'complete' && (
                            <> &middot; {formatDuration(run.createdAt, run.updatedAt)}</>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            runStatus === 'complete'
                              ? 'bg-success/10 text-success'
                              : runStatus === 'running'
                                ? 'bg-primary/10 text-primary-light'
                                : runStatus === 'failed'
                                  ? 'bg-danger/10 text-danger'
                                  : 'bg-warning/10 text-warning'
                          }`}
                        >
                          {runStatus}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-text-dim">
                          <Clock size={12} />
                          {timeAgo(run.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
