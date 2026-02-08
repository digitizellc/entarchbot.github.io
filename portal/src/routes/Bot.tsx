import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Square,
  RefreshCw,
  Terminal,
  GitBranch,
  FolderGit2,
  Settings2,
  CheckCircle2,
  Loader2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';

type BotStatus = 'idle' | 'queued' | 'running' | 'complete' | 'failed' | 'stopped';

const statusConfig: Record<BotStatus, { label: string; color: string; icon: React.ElementType }> = {
  idle: { label: 'Ready to Launch', color: 'text-text-dim', icon: Play },
  queued: { label: 'Queued', color: 'text-warning', icon: Clock },
  running: { label: 'Running', color: 'text-primary-light', icon: RefreshCw },
  complete: { label: 'Complete', color: 'text-success', icon: CheckCircle2 },
  failed: { label: 'Failed', color: 'text-danger', icon: AlertCircle },
  stopped: { label: 'Stopped', color: 'text-warning', icon: Square },
};

interface BotRun {
  PK: string;
  SK: string;
  status: string;
  executionArn?: string;
  executionStatus?: string;
  outputRepo: string;
  outputBranch: string;
  tokenBudget: number;
  autoShutdown: boolean;
  tokensUsed: number;
  docsGenerated: number;
  createdAt: string;
  updatedAt: string;
}

interface LogEntry {
  time: string;
  msg: string;
  type: 'cmd' | 'info' | 'success' | 'error';
}

export default function Bot() {
  const { call } = useApi();
  const [status, setStatus] = useState<BotStatus>('idle');
  const [currentRun, setCurrentRun] = useState<BotRun | null>(null);
  const [history, setHistory] = useState<BotRun[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [autoShutdown, setAutoShutdown] = useState(true);
  const [tokenBudget, setTokenBudget] = useState('10000');
  const [outputRepo, setOutputRepo] = useState('');
  const [outputBranch, setOutputBranch] = useState('main');
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const configPrefilledRef = useRef(false);

  const isRunning = ['queued', 'running'].includes(status);
  const StatusIcon = statusConfig[status]?.icon ?? Play;

  // Build log entries from run data
  const buildLogsFromRun = useCallback((run: BotRun): LogEntry[] => {
    const entries: LogEntry[] = [];
    const time = new Date(run.createdAt).toLocaleTimeString('en-US', { hour12: false });
    entries.push({ time, msg: `$ entarchbot scan --repo ${run.outputRepo} --branch ${run.outputBranch}`, type: 'cmd' });
    entries.push({ time, msg: `Token budget: ${run.tokenBudget.toLocaleString()}`, type: 'info' });
    if (run.tokensUsed > 0) {
      entries.push({ time, msg: `Tokens used so far: ${run.tokensUsed.toLocaleString()}`, type: 'info' });
    }
    if (run.docsGenerated > 0) {
      entries.push({ time, msg: `${run.docsGenerated} documents generated`, type: 'success' });
    }
    if (run.status === 'failed') {
      entries.push({ time, msg: 'Run failed — check logs for details', type: 'error' });
    }
    if (run.status === 'complete') {
      entries.push({ time, msg: `All tasks complete. ${run.docsGenerated} documents generated and committed.`, type: 'success' });
    }
    return entries;
  }, []);

  // Fetch current bot status
  const fetchStatus = useCallback(async () => {
    try {
      const { data } = await call<{ status: BotStatus; run: BotRun | null }>('/bot/status');
      setStatus(data.status);
      setCurrentRun(data.run);
      if (data.run) {
        setLogs(buildLogsFromRun(data.run));
        // Pre-fill config from latest run (only once)
        if (!configPrefilledRef.current) {
          configPrefilledRef.current = true;
          setOutputRepo(data.run.outputRepo);
          setOutputBranch(data.run.outputBranch);
          setTokenBudget(String(data.run.tokenBudget));
          setAutoShutdown(data.run.autoShutdown);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bot status');
    }
  }, [call, buildLogsFromRun]);

  // Fetch run history
  const fetchHistory = useCallback(async () => {
    try {
      const { data } = await call<{ runs: BotRun[] }>('/bot/history');
      setHistory(data.runs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load run history');
    }
  }, [call]);

  // Initial load
  useEffect(() => {
    async function init() {
      setLoading(true);
      await Promise.all([fetchStatus(), fetchHistory()]);
      setLoading(false);
    }
    init();
  }, [fetchStatus, fetchHistory]);

  // Poll while running
  useEffect(() => {
    if (isRunning) {
      pollRef.current = setInterval(fetchStatus, 5000);
    } else if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
      // Refresh history when a run finishes
      fetchHistory();
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [isRunning, fetchStatus, fetchHistory]);

  const handleLaunch = async () => {
    if (!outputRepo.trim()) {
      setError('Output repository is required');
      return;
    }
    setError(null);
    setLaunching(true);
    try {
      const { data } = await call<{ runId: string; status: string }>('/bot/launch', {
        method: 'POST',
        body: JSON.stringify({
          outputRepo: outputRepo.trim(),
          outputBranch: outputBranch.trim() || 'main',
          tokenBudget: Number(tokenBudget) || 10000,
          autoShutdown,
        }),
      });
      setStatus('queued');
      setLogs([
        { time: new Date().toLocaleTimeString('en-US', { hour12: false }), msg: `Bot launched — run ID: ${data.runId}`, type: 'success' },
      ]);
      await fetchStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to launch bot');
    } finally {
      setLaunching(false);
    }
  };

  const handleStop = async () => {
    setStopping(true);
    try {
      const runId = currentRun?.SK?.replace('RUN#', '');
      await call('/bot/stop', {
        method: 'POST',
        body: JSON.stringify({ runId }),
      });
      setStatus('stopped');
      setLogs((prev) => [
        ...prev,
        { time: new Date().toLocaleTimeString('en-US', { hour12: false }), msg: 'Bot stopped by user', type: 'error' },
      ]);
      await fetchHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stop bot');
    } finally {
      setStopping(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Bot Control</h2>
          <p className="mt-1 text-sm text-text-muted">Launch, monitor, and configure your architecture scanning bot.</p>
        </div>
        <div className={`flex items-center gap-2 ${statusConfig[status]?.color ?? 'text-text-dim'}`}>
          {isRunning ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <StatusIcon size={18} />
          )}
          <span className="text-sm font-semibold">{statusConfig[status]?.label ?? status}</span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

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
              placeholder="myorg/architecture-docs"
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
              onClick={handleStop}
              disabled={stopping}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-semibold text-danger transition-all hover:bg-danger/20 disabled:opacity-50"
            >
              {stopping ? <Loader2 size={16} className="animate-spin" /> : <Square size={16} />}
              {stopping ? 'Stopping...' : 'Stop Bot'}
            </button>
          ) : (
            <button
              onClick={handleLaunch}
              disabled={launching}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-50"
            >
              {launching ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              {launching ? 'Launching...' : 'Launch Bot'}
            </button>
          )}

          {/* Recent runs */}
          {history.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">Recent Runs</h3>
              <div className="rounded-xl border border-border bg-bg-card divide-y divide-border">
                {history.slice(0, 5).map((run) => {
                  const runId = run.SK.replace('RUN#', '').slice(0, 8);
                  const runStatus = run.status as BotStatus;
                  return (
                    <div key={run.SK} className="flex items-center justify-between px-4 py-2.5">
                      <div>
                        <p className="text-xs font-mono text-text-muted">{runId}</p>
                        <p className="text-[11px] text-text-dim">
                          {run.docsGenerated} docs &middot; {run.tokensUsed.toLocaleString()} tokens
                        </p>
                      </div>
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
                        {run.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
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
                entarchbot — {isRunning ? 'live' : status}
              </span>
            </div>
            {/* Log content */}
            <div className="h-[440px] overflow-y-auto p-4 font-mono text-xs leading-relaxed">
              {status === 'idle' && logs.length === 0 ? (
                <p className="text-text-dim">Waiting for bot to launch...</p>
              ) : (
                <div className="space-y-0.5">
                  {logs.map((log, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="shrink-0 text-text-dim">{log.time}</span>
                      <span
                        className={
                          log.type === 'cmd'
                            ? 'text-accent-light'
                            : log.type === 'success'
                              ? 'text-success'
                              : log.type === 'error'
                                ? 'text-danger'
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
                      <span>{statusConfig[status]?.label ?? 'Processing'}...</span>
                    </div>
                  )}
                  {status === 'complete' && currentRun && (
                    <div className="mt-2 flex items-center gap-2 text-success">
                      <CheckCircle2 size={14} />
                      <span>All tasks complete. {currentRun.docsGenerated} documents generated and committed.</span>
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
