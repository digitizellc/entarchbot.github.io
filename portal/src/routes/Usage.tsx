import { BarChart3, TrendingUp, AlertTriangle, CreditCard, ArrowUpRight } from 'lucide-react';
import StatCard from '../components/ui/StatCard';

// Mock usage data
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
  { date: 'Feb 1, 2026', description: 'Scale Plan — Monthly', amount: '$1,490.00', type: 'subscription' },
  { date: 'Jan 28, 2026', description: 'Overage — 12,340 tokens', amount: '$111.06', type: 'overage' },
  { date: 'Jan 1, 2026', description: 'Scale Plan — Monthly', amount: '$1,490.00', type: 'subscription' },
];

export default function Usage() {
  const totalUsed = 32450;
  const totalIncluded = 200000;
  const percentUsed = Math.round((totalUsed / totalIncluded) * 100);
  const projectedOverage = 0;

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
          value="Scale"
          subtitle="$1,490/mo — 200K tokens"
          icon={<CreditCard size={20} />}
        />
        <StatCard
          label="Projected Overage"
          value={`$${projectedOverage}`}
          subtitle="At current burn rate"
          icon={<TrendingUp size={20} />}
        />
        <StatCard
          label="Overage Rate"
          value="$0.009"
          subtitle="Per additional token"
          icon={<AlertTriangle size={20} />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Usage bar chart */}
        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            This Week's Usage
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
                  style={{ width: `${percentUsed}%` }}
                />
              </div>
            </div>

            {/* Bar chart */}
            <div className="flex items-end gap-3 h-40">
              {dailyUsage.map((day) => (
                <div key={day.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] text-text-dim font-mono">
                    {day.tokens.toLocaleString()}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-primary/60 to-primary transition-all duration-500 hover:from-primary/80 hover:to-primary-light"
                    style={{ height: `${(day.tokens / maxUsage) * 100}%` }}
                  />
                  <span className="text-[11px] font-medium text-text-dim">{day.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Billing history */}
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            Recent Charges
          </h3>
          <div className="rounded-xl border border-border bg-bg-card divide-y divide-border">
            {recentCharges.map((charge, i) => (
              <div key={i} className="px-4 py-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{charge.amount}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      charge.type === 'overage' ? 'bg-warning/10 text-warning' : 'bg-primary/10 text-primary-light'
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
              <button className="flex items-center gap-1 text-xs font-medium text-primary-light hover:text-accent-light">
                View all invoices
                <ArrowUpRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
