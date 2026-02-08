import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, CreditCard, ArrowUpRight, Loader2 } from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import { useApi } from '../hooks/useApi';

interface UsageSummary {
  tokensUsed: number;
  tokensIncluded: number;
  overageTokens: number;
  overageCost: number;
  plan: string;
  planCost: number;
  overageRate: number;
}

interface DailyUsageItem {
  PK: string;
  SK: string;
  [key: string]: unknown;
}

interface RunUsageItem {
  runId: string;
  status: string;
  tokensUsed: number;
  docsGenerated: number;
  createdAt: string;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseDailyUsage(items: DailyUsageItem[]): { day: string; tokens: number }[] {
  // Extract date from SK format "USAGE_DAILY#YYYY-MM-DD" and aggregate
  return items
    .map((item) => {
      const dateStr = item.SK.replace('USAGE_DAILY#', '');
      const date = new Date(dateStr);
      const dayName = DAY_NAMES[date.getDay()];
      // Look for a tokens/tokensUsed field
      const tokens = (item.tokensUsed ?? item.tokens ?? 0) as number;
      return { day: dayName, date: dateStr, tokens };
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7); // last 7 days
}

export default function Usage() {
  const { call } = useApi();
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [dailyUsage, setDailyUsage] = useState<{ day: string; tokens: number }[]>([]);
  const [runs, setRuns] = useState<RunUsageItem[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const errs: string[] = [];
      const [summaryRes, dailyRes, runsRes] = await Promise.allSettled([
        call<{ usage: UsageSummary }>('/usage/summary'),
        call<{ daily: DailyUsageItem[] }>('/usage/daily'),
        call<{ runs: RunUsageItem[] }>('/usage/runs'),
      ]);
      if (summaryRes.status === 'fulfilled') setUsage(summaryRes.value.data.usage);
      else errs.push(`Usage summary: ${summaryRes.reason instanceof Error ? summaryRes.reason.message : 'Failed to load'}`);
      if (dailyRes.status === 'fulfilled') setDailyUsage(parseDailyUsage(dailyRes.value.data.daily));
      else errs.push(`Daily usage: ${dailyRes.reason instanceof Error ? dailyRes.reason.message : 'Failed to load'}`);
      if (runsRes.status === 'fulfilled') setRuns(runsRes.value.data.runs.slice(0, 10));
      else errs.push(`Run breakdown: ${runsRes.reason instanceof Error ? runsRes.reason.message : 'Failed to load'}`);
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

  const totalUsed = usage?.tokensUsed ?? 0;
  const totalIncluded = usage?.tokensIncluded ?? 200000;
  const percentUsed = totalIncluded > 0 ? Math.round((totalUsed / totalIncluded) * 100) : 0;
  const projectedOverage = usage?.overageCost ?? 0;
  const planName = usage?.plan ?? 'scale';
  const planCost = usage?.planCost ?? 1490;
  const overageRate = usage?.overageRate ?? 0.009;

  const maxUsage = Math.max(...dailyUsage.map((d) => d.tokens), 1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Usage & Billing</h2>
          <p className="mt-1 text-sm text-text-muted">Monitor token credit consumption and manage your subscription.</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/30">
          <CreditCard size={16} />
          Buy More Credits
        </button>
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

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tokens Used"
          value={totalUsed.toLocaleString()}
          subtitle={`of ${totalIncluded.toLocaleString()} included`}
          icon={<BarChart3 size={20} />}
        />
        <StatCard
          label="Current Plan"
          value={planName.charAt(0).toUpperCase() + planName.slice(1)}
          subtitle={`$${(planCost / 100).toLocaleString()}/mo — ${(totalIncluded / 1000).toLocaleString()}K tokens`}
          icon={<CreditCard size={20} />}
        />
        <StatCard
          label="Projected Overage"
          value={`$${projectedOverage.toFixed(2)}`}
          subtitle="At current burn rate"
          icon={<TrendingUp size={20} />}
        />
        <StatCard
          label="Overage Rate"
          value={`$${overageRate}`}
          subtitle="Per additional token"
          icon={<AlertTriangle size={20} />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Usage bar chart */}
        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            Recent Daily Usage
          </h3>
          <div className="rounded-xl border border-border bg-bg-card p-5">
            {/* Progress bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-muted">Monthly credit usage</span>
                <span className="font-semibold">
                  {totalUsed.toLocaleString()} / {totalIncluded.toLocaleString()}{' '}
                  <span className="text-text-dim font-normal">({percentUsed}%)</span>
                </span>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
                  style={{ width: `${Math.min(percentUsed, 100)}%` }}
                />
              </div>
            </div>

            {/* Bar chart */}
            <div className="flex items-end gap-3 h-40">
              {dailyUsage.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-sm text-text-dim">
                  No daily usage data yet
                </div>
              ) : (
                dailyUsage.map((day) => (
                  <div key={day.day} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[10px] text-text-dim font-mono">
                      {day.tokens.toLocaleString()}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-primary/60 to-primary transition-all duration-500 hover:from-primary/80 hover:to-primary-light"
                      style={{ height: `${(day.tokens / maxUsage) * 100}%`, minHeight: day.tokens > 0 ? '4px' : '0' }}
                    />
                    <span className="text-[11px] font-medium text-text-dim">{day.day}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Per-run token breakdown */}
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            Per-Run Breakdown
          </h3>
          <div className="rounded-xl border border-border bg-bg-card divide-y divide-border">
            {runs.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-text-dim">No run data yet</div>
            ) : (
              runs.map((run) => (
                <div key={run.runId} className="px-4 py-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{run.tokensUsed.toLocaleString()} tokens</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        run.status === 'complete'
                          ? 'bg-success/10 text-success'
                          : run.status === 'running'
                            ? 'bg-primary/10 text-primary-light'
                            : run.status === 'failed'
                              ? 'bg-danger/10 text-danger'
                              : 'bg-warning/10 text-warning'
                      }`}
                    >
                      {run.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-text-dim">
                    {run.docsGenerated} docs generated
                  </p>
                  <p className="text-[11px] text-text-dim">
                    {new Date(run.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              ))
            )}
            {runs.length > 0 && (
              <div className="px-4 py-3">
                <button className="flex items-center gap-1 text-xs font-medium text-primary-light hover:text-accent-light">
                  View all runs
                  <ArrowUpRight size={12} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
