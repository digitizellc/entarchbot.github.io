import { useState } from 'react';
import {
  Play,
  Square,
  RefreshCw,
  Terminal,
  GitBranch,
  FolderGit2,
  Settings2,
  Zap,
  CheckCircle2,
  Loader2,
  Clock,
  FileText,
} from 'lucide-react';

type BotStatus = 'idle' | 'queued' | 'scanning' | 'generating' | 'committing' | 'summarizing' | 'complete';

const statusConfig: Record<BotStatus, { label: string; color: string; icon: React.ElementType }> = {
  idle: { label: 'Ready to Launch', color: 'text-text-dim', icon: Play },
  queued: { label: 'Queued', color: 'text-warning', icon: Clock },
  scanning: { label: 'Scanning Repos & Infra', color: 'text-cta', icon: RefreshCw },
  generating: { label: 'Generating Documentation', color: 'text-cta', icon: Zap },
  committing: { label: 'Committing to Git', color: 'text-cta', icon: GitBranch },
  summarizing: { label: 'Creating Master Summary', color: 'text-cta', icon: FileText },
  complete: { label: 'Complete', color: 'text-success', icon: CheckCircle2 },
};

const mockLogs = [
  { time: '12:04:01', msg: '$ entarchbot watch --repo myorg/platform', type: 'cmd' as const },
  { time: '12:04:02', msg: 'Scanning 1,247 files across 38 services...', type: 'info' as const },
  { time: '12:04:05', msg: 'Spawning subagent: code-analysis (order-service)', type: 'info' as const },
  { time: '12:04:05', msg: 'Spawning subagent: code-analysis (payment-api)', type: 'info' as const },
  { time: '12:04:05', msg: 'Spawning subagent: infra-scan (terraform)', type: 'info' as const },
  { time: '12:04:05', msg: 'Spawning subagent: data-flow-mapping', type: 'info' as const },
  { time: '12:04:12', msg: 'Detected infrastructure change: terraform/vpc.tf', type: 'success' as const },
  { time: '12:04:18', msg: 'Subagent complete: code-analysis (order-service) — 4 docs', type: 'success' as const },
  { time: '12:04:23', msg: 'Committed: docs/order-service/architecture.md', type: 'success' as const },
  { time: '12:04:25', msg: 'Subagent complete: infra-scan — 3 docs', type: 'success' as const },
];

export default function Bot() {
  const [status, setStatus] = useState<BotStatus>('idle');
  const [autoShutdown, setAutoShutdown] = useState(true);
  const [tokenBudget, setTokenBudget] = useState('10000');
  const [outputRepo, setOutputRepo] = useState('myorg/architecture-docs');
  const [outputBranch, setOutputBranch] = useState('main');

  const isRunning = !['idle', 'complete'].includes(status);
  const StatusIcon = statusConfig[status].icon;

  const handleLaunch = () => {
    setStatus('scanning');
    setTimeout(() => setStatus('generating'), 3000);
    setTimeout(() => setStatus('committing'), 6000);
    setTimeout(() => setStatus('summarizing'), 8000);
    setTimeout(() => setStatus('complete'), 10000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Bot Control</h2>
          <p className="mt-1 text-sm text-text-muted">Launch, monitor, and configure your architecture scanning bot.</p>
        </div>
        <div className={`flex items-center gap-2 ${statusConfig[status].color}`}>
          {isRunning ? (
            <Loader2 size={18} className="animate-spin" aria-hidden />
          ) : (
            <StatusIcon size={18} aria-hidden />
          )}
          <span className="text-sm font-semibold">{statusConfig[status].label}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">Configuration</h3>

          <div className="rounded-xl border border-border bg-card p-4">
            <label className="mb-2 flex items-center gap-2 text-xs font-medium text-text-muted">
              <FolderGit2 size={14} aria-hidden />
              Output Git Repository
            </label>
            <input
              type="text"
              value={outputRepo}
              onChange={(e) => setOutputRepo(e.target.value)}
              disabled={isRunning}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-text outline-none transition-colors duration-200 focus:border-cta focus:ring-2 focus:ring-cta/20 disabled:opacity-50"
            />
            <label className="mt-3 mb-1.5 flex items-center gap-2 text-xs font-medium text-text-muted">
              <GitBranch size={14} aria-hidden />
              Branch
            </label>
            <input
              type="text"
              value={outputBranch}
              onChange={(e) => setOutputBranch(e.target.value)}
              disabled={isRunning}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-text outline-none transition-colors duration-200 focus:border-cta focus:ring-2 focus:ring-cta/20 disabled:opacity-50"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-card p-4">
            <label className="flex items-center gap-2 text-xs font-medium text-text-muted">
              <Settings2 size={14} aria-hidden />
              Options
            </label>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Auto-shutdown on complete</span>
              <button
                type="button"
                onClick={() => setAutoShutdown(!autoShutdown)}
                disabled={isRunning}
                className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors duration-200 ${autoShutdown ? 'bg-cta' : 'bg-border-light'} disabled:opacity-50`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-200 ${autoShutdown ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-muted">Token budget cap</span>
              </div>
              <input
                type="number"
                value={tokenBudget}
                onChange={(e) => setTokenBudget(e.target.value)}
                disabled={isRunning}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm text-text outline-none transition-colors duration-200 focus:border-cta focus:ring-2 focus:ring-cta/20 disabled:opacity-50"
              />
            </div>
          </div>

          {isRunning ? (
            <button
              type="button"
              onClick={() => setStatus('idle')}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-semibold text-danger transition-all duration-200 hover:bg-danger/20"
            >
              <Square size={16} aria-hidden />
              Stop Bot
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLaunch}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-cta px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cta/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cta/30"
            >
              <Play size={16} aria-hidden />
              Launch Bot
            </button>
          )}
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">Live Output</h3>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center gap-2 border-b border-border bg-black/20 px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-[#ef4444]" />
              <span className="h-3 w-3 rounded-full bg-[#f59e0b]" />
              <span className="h-3 w-3 rounded-full bg-[#22c55e]" />
              <span className="ml-auto flex items-center gap-1.5 font-mono text-xs text-text-dim">
                <Terminal size={12} aria-hidden />
                entarchbot — live
              </span>
            </div>
            <div className="h-[440px] overflow-y-auto p-4 font-mono text-xs leading-relaxed">
              {status === 'idle' ? (
                <p className="text-text-dim">Waiting for bot to launch...</p>
              ) : (
                <div className="space-y-0.5">
                  {mockLogs.map((log, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="shrink-0 text-text-dim">{log.time}</span>
                      <span
                        className={
                          log.type === 'cmd'
                            ? 'text-cta'
                            : log.type === 'success'
                              ? 'text-success'
                              : 'text-text-muted'
                        }
                      >
                        {log.msg}
                      </span>
                    </div>
                  ))}
                  {isRunning && (
                    <div className="flex items-center gap-2 pt-1 text-cta">
                      <Loader2 size={12} className="animate-spin" aria-hidden />
                      <span>{statusConfig[status].label}...</span>
                    </div>
                  )}
                  {status === 'complete' && (
                    <div className="mt-2 flex items-center gap-2 text-success">
                      <CheckCircle2 size={14} aria-hidden />
                      <span>All tasks complete. 14 documents generated and committed.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
