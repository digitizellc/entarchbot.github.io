import { BarChart3, TrendingUp, AlertTriangle, CreditCard, ArrowUpRight } from 'lucide-react';
import StatCard from '../components/ui/StatCard';

const dailyUsage = [
  { day: 'Mon', tokens: 4200 },
  { day: 'Tue', tokens: 6800 },
  { day: 'Wed', tokens: 5100 },
  { day: 'Thu', tokens: 7200 },
  { day: 'Fri', tokens: 3900 },
  { day: 'Sat', tokens: 1200 },
  { day: 'Sun', tokens: 800 },
];

const maxUsage = Math.max(...dailyUsage.map((d) => d.tokens));

const recentCharges = [
  { date: 'Feb 1, 2026', description: 'Scale Plan — Monthly', amount: '$1,490.00', type: 'subscription' as const },
  { date: 'Jan 28, 2026', description: 'Overage — 12,340 tokens', amount: '$111.06', type: 'overage' as const },
  { date: 'Jan 1, 2026', description: 'Scale Plan — Monthly', amount: '$1,490.00', type: 'subscription' as const },
];

export default function Usage() {
  const totalUsed = 32450;
  const totalIncluded = 200000;
  const percentUsed = Math.round((totalUsed / totalIncluded) * 100);
  const projectedOverage = 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Usage & Billing</h2>
          <p className="mt-1 text-sm text-text-muted">Monitor token credit consumption and manage your subscription.</p>
        </div>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-cta px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-cta/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-cta/30"
        >
          <CreditCard size={16} aria-hidden />
          Buy More Credits
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tokens Used" value={totalUsed.toLocaleString()} subtitle={`of ${totalIncluded.toLocaleString()} included`} icon={<BarChart3 size={20} aria-hidden />} />
        <StatCard label="Current Plan" value="Scale" subtitle="$1,490/mo — 200K tokens" icon={<CreditCard size={20} aria-hidden />} />
        <StatCard label="Projected Overage" value={`$${projectedOverage}`} subtitle="At current burn rate" icon={<TrendingUp size={20} aria-hidden />} />
        <StatCard label="Overage Rate" value="$0.009" subtitle="Per additional token" icon={<AlertTriangle size={20} aria-hidden />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            This Week&apos;s Usage
          </h3>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-muted">Monthly credit usage</span>
                <span className="font-semibold">
                  {totalUsed.toLocaleString()} / {totalIncluded.toLocaleString()}{' '}
                  <span className="font-normal text-text-dim">({percentUsed}%)</span>
                </span>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-cta transition-all duration-700"
                  style={{ width: `${percentUsed}%` }}
                />
              </div>
            </div>

            <div className="flex h-40 items-end gap-3">
              {dailyUsage.map((day) => (
                <div key={day.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="font-mono text-[10px] text-text-dim">
                    {day.tokens.toLocaleString()}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-cta transition-all duration-500 hover:opacity-90"
                    style={{ height: `${(day.tokens / maxUsage) * 100}%` }}
                  />
                  <span className="text-[11px] font-medium text-text-dim">{day.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            Recent Charges
          </h3>
          <div className="divide-y divide-border rounded-xl border border-border bg-card">
            {recentCharges.map((charge, i) => (
              <div key={i} className="px-4 py-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{charge.amount}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      charge.type === 'overage' ? 'bg-warning/10 text-warning' : 'bg-cta/10 text-cta'
                    }`}
                  >
                    {charge.type}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-text-dim">{charge.description}</p>
                <p className="text-[11px] text-text-dim">{charge.date}</p>
              </div>
            ))}
            <div className="px-4 py-3">
              <button type="button" className="flex cursor-pointer items-center gap-1 text-xs font-medium text-cta hover:opacity-90">
                View all invoices
                <ArrowUpRight size={12} aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
