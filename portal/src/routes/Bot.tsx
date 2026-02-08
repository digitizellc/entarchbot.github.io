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
  scanning: { label: 'Scanning Repos & Infra', color: 'text-primary-light', icon: RefreshCw },
  generating: { label: 'Generating Documentation', color: 'text-accent-light', icon: Zap },
  committing: { label: 'Committing to Git', color: 'text-primary-light', icon: GitBranch },
  summarizing: { label: 'Creating Master Summary', color: 'text-accent-light', icon: FileText },
  complete: { label: 'Complete', color: 'text-success', icon: CheckCircle2 },
};

// Mock log lines
const mockLogs = [
  { time: '12:04:01', msg: '$ entarchbot watch --repo myorg/platform', type: 'cmd' },
  { time: '12:04:02', msg: 'Scanning 1,247 files across 38 services...', type: 'info' },
  { time: '12:04:05', msg: 'Spawning subagent: code-analysis (order-service)', type: 'info' },
  { time: '12:04:05', msg: 'Spawning subagent: code-analysis (payment-api)', type: 'info' },
  { time: '12:04:05', msg: 'Spawning subagent: infra-scan (terraform)', type: 'info' },
  { time: '12:04:05', msg: 'Spawning subagent: data-flow-mapping', type: 'info' },
  { time: '12:04:12', msg: 'Detected infrastructure change: terraform/vpc.tf', type: 'success' },
  { time: '12:04:18', msg: 'Subagent complete: code-analysis (order-service) — 4 docs', type: 'success' },
  { time: '12:04:23', msg: 'Committed: docs/order-service/architecture.md', type: 'success' },
  { time: '12:04:25', msg: 'Subagent complete: infra-scan — 3 docs', type: 'success' },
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
    // Simulate progression
    setTimeout(() => setStatus('generating'), 3000);
    setTimeout(() => setStatus('committing'), 6000);
    setTimeout(() => setStatus('summarizing'), 8000);
    setTimeout(() => setStatus('complete'), 10000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Bot Control</h2>
          <p className="mt-1 text-sm text-text-muted">Launch, monitor, and configure your architecture scanning bot.</p>
        </div>
        <div className={`flex items-center gap-2 ${statusConfig[status].color}`}>
          {isRunning ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <StatusIcon size={18} />
          )}
          <span className="text-sm font-semibold">{statusConfig[status].label}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Configuration panel */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">Configuration</h3>

          {/* Output repo */}
          <div className="rounded-xl border border-border bg-bg-card p-4">
            <label className="mb-2 flex items-center gap-2 text-xs font-medium text-text-muted">
              <FolderGit2 size={14} />
              Output Git Repository
            </label>
            <input
              type="text"
              value={outputRepo}
              onChange={(e) => setOutputRepo(e.target.value)}
              disabled={isRunning}
              className="w-full rounded-lg border border-border bg-bg-subtle px-3 py-2 text-sm text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
            />
            <label className="mt-3 mb-1.5 flex items-center gap-2 text-xs font-medium text-text-muted">
              <GitBranch size={14} />
              Branch
            </label>
            <input
              type="text"
              value={outputBranch}
              onChange={(e) => setOutputBranch(e.target.value)}
              disabled={isRunning}
              className="w-full rounded-lg border border-border bg-bg-subtle px-3 py-2 text-sm text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
            />
          </div>

          {/* Options */}
          <div className="rounded-xl border border-border bg-bg-card p-4 space-y-3">
            <label className="flex items-center gap-2 text-xs font-medium text-text-muted">
              <Settings2 size={14} />
              Options
            </label>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Auto-shutdown on complete</span>
              <button
                onClick={() => setAutoShutdown(!autoShutdown)}
                disabled={isRunning}
                className={`relative h-6 w-11 rounded-full transition-colors ${autoShutdown ? 'bg-primary' : 'bg-border-light'} disabled:opacity-50`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${autoShutdown ? 'translate-x-5' : 'translate-x-0'}`}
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
                className="mt-1 w-full rounded-lg border border-border bg-bg-subtle px-3 py-1.5 text-sm text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              />
            </div>
          </div>

          {/* Launch / Stop button */}
          {isRunning ? (
            <button
              onClick={() => setStatus('idle')}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-semibold text-danger transition-all hover:bg-danger/20"
            >
              <Square size={16} />
              Stop Bot
            </button>
          ) : (
            <button
              onClick={handleLaunch}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30"
            >
              <Play size={16} />
              Launch Bot
            </button>
          )}
        </div>

        {/* Live log terminal */}
        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">Live Output</h3>
          <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
            {/* Terminal bar */}
            <div className="flex items-center gap-2 border-b border-border bg-black/20 px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-[#ef4444]" />
              <span className="h-3 w-3 rounded-full bg-[#f59e0b]" />
              <span className="h-3 w-3 rounded-full bg-[#22c55e]" />
              <span className="ml-auto flex items-center gap-1.5 text-xs text-text-dim font-mono">
                <Terminal size={12} />
                entarchbot — live
              </span>
            </div>
            {/* Log content */}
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
                            ? 'text-accent-light'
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
                    <div className="flex items-center gap-2 pt-1 text-primary-light">
                      <Loader2 size={12} className="animate-spin" />
                      <span>{statusConfig[status].label}...</span>
                    </div>
                  )}
                  {status === 'complete' && (
                    <div className="mt-2 flex items-center gap-2 text-success">
                      <CheckCircle2 size={14} />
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
