import { useState, useEffect, useCallback } from 'react';
import {
  Github,
  Gitlab,
  Cloud,
  Server,
  FileText,
  CheckCircle2,
  AlertCircle,
  Plus,
  ExternalLink,
  Key,
  Trash2,
  Loader2,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';

// Icon mapping based on integration type/name
function getIcon(type: string, name: string): React.ElementType {
  const lower = name.toLowerCase();
  if (lower.includes('github')) return Github;
  if (lower.includes('gitlab')) return Gitlab;
  if (lower.includes('terraform') || lower.includes('pulumi')) return Server;
  if (lower.includes('confluence') || lower.includes('wiki') || lower.includes('notion')) return FileText;
  if (['cloud', 'aws', 'azure', 'gcp'].some((k) => lower.includes(k))) return Cloud;
  if (type === 'source') return Github;
  if (type === 'cloud' || type === 'iac') return Cloud;
  return FileText;
}

interface ApiIntegration {
  PK: string;
  SK: string;
  type: string;
  name: string;
  endpoint: string | null;
  secretRef: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface DisplayIntegration {
  id: string;
  name: string;
  type: string;
  icon: React.ElementType;
  status: 'connected' | 'disconnected' | 'error';
  createdAt: string;
  updatedAt: string;
  endpoint: string | null;
}

const typeLabels: Record<string, string> = {
  source: 'Source Code',
  cloud: 'Cloud & Infrastructure',
  iac: 'Infrastructure as Code',
  destination: 'Output Destinations',
};

function toDisplay(item: ApiIntegration): DisplayIntegration {
  const id = item.SK.replace('INTEGRATION#', '');
  return {
    id,
    name: item.name,
    type: item.type,
    icon: getIcon(item.type, item.name),
    status: item.status as DisplayIntegration['status'],
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    endpoint: item.endpoint,
  };
}

export default function Integrations() {
  const { call } = useApi();
  const [integrations, setIntegrations] = useState<DisplayIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formType, setFormType] = useState('');
  const [formName, setFormName] = useState('');
  const [formToken, setFormToken] = useState('');
  const [formEndpoint, setFormEndpoint] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchIntegrations = useCallback(async () => {
    try {
      const { data } = await call<{ integrations: ApiIntegration[] }>('/integrations');
      setIntegrations(data.integrations.map(toDisplay));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load integrations');
    }
  }, [call]);

  useEffect(() => {
    async function init() {
      setLoading(true);
      await fetchIntegrations();
      setLoading(false);
    }
    init();
  }, [fetchIntegrations]);

  const openCreate = () => {
    setEditingId(null);
    setFormType('source');
    setFormName('');
    setFormToken('');
    setFormEndpoint('');
    setError(null);
    setShowSetupModal(true);
  };

  const openEdit = (integration: DisplayIntegration) => {
    setEditingId(integration.id);
    setFormType(integration.type);
    setFormName(integration.name);
    setFormToken('');
    setFormEndpoint(integration.endpoint ?? '');
    setError(null);
    setShowSetupModal(true);
  };

  const handleSave = async () => {
    if (!formType.trim() || !formName.trim()) {
      setError('Type and name are required');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {
        type: formType.trim(),
        name: formName.trim(),
      };
      if (formToken) body.credentials = { token: formToken };
      if (formEndpoint) body.endpoint = formEndpoint.trim();

      if (editingId) {
        await call(`/integrations/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        });
      } else {
        await call('/integrations', {
          method: 'POST',
          body: JSON.stringify(body),
        });
      }
      setShowSetupModal(false);
      await fetchIntegrations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save integration');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    setError(null);
    try {
      await call(`/integrations/${id}`, { method: 'DELETE' });
      await fetchIntegrations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete integration');
    } finally {
      setDeleting(null);
    }
  };

  const groupedIntegrations = integrations.reduce(
    (acc, item) => {
      (acc[item.type] ||= []).push(item);
      return acc;
    },
    {} as Record<string, DisplayIntegration[]>,
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Integrations</h2>
          <p className="mt-1 text-sm text-text-muted">
            Connect your code repositories, cloud accounts, and output destinations.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-text-dim">
            <CheckCircle2 size={16} className="text-success" />
            <span>
              {integrations.filter((i) => i.status === 'connected').length} of {integrations.length} connected
            </span>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/30"
          >
            <Plus size={16} />
            Add Integration
          </button>
        </div>
      </div>

      {error && !showSetupModal && (
        <div className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Integration groups */}
      {integrations.length === 0 ? (
        <div className="rounded-xl border border-border bg-bg-card px-8 py-16 text-center">
          <p className="text-text-muted">No integrations configured yet.</p>
          <p className="mt-1 text-sm text-text-dim">Click "Add Integration" to connect your first service.</p>
        </div>
      ) : (
        Object.entries(groupedIntegrations).map(([type, items]) => (
          <div key={type}>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
              {typeLabels[type] ?? type}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((integration) => {
                const Icon = integration.icon;
                return (
                  <div
                    key={integration.id}
                    className="group relative rounded-xl border border-border bg-bg-card p-5 transition-all hover:border-border-light hover:bg-bg-card-hover"
                  >
                    {/* Status indicator */}
                    <div className="absolute right-4 top-4">
                      {integration.status === 'connected' ? (
                        <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">
                          <span className="h-1.5 w-1.5 rounded-full bg-success" />
                          Connected
                        </span>
                      ) : integration.status === 'error' ? (
                        <span className="flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-0.5 text-[11px] font-semibold text-danger">
                          <AlertCircle size={12} />
                          Error
                        </span>
                      ) : null}
                    </div>

                    {/* Icon + name */}
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary-light">
                        <Icon size={20} />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold">{integration.name}</h4>
                        <p className="text-[11px] text-text-dim">
                          Added {new Date(integration.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Endpoint */}
                    {integration.endpoint && (
                      <p className="mt-3 text-xs text-text-dim leading-relaxed truncate">{integration.endpoint}</p>
                    )}

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2">
                      {integration.status === 'connected' ? (
                        <>
                          <button
                            onClick={() => openEdit(integration)}
                            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-border-light hover:text-text"
                          >
                            <Key size={12} />
                            Update Credentials
                          </button>
                          <button
                            onClick={() => handleDelete(integration.id)}
                            disabled={deleting === integration.id}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-text-dim transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                          >
                            {deleting === integration.id ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <Trash2 size={12} />
                            )}
                            Disconnect
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => openEdit(integration)}
                          className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/30"
                        >
                          <Plus size={14} />
                          Connect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}

      {/* Setup / Edit Modal */}
      {showSetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-bg-card p-6 shadow-2xl">
            <h3 className="text-lg font-bold">
              {editingId ? 'Update Integration' : 'Add New Integration'}
            </h3>
            <p className="mt-1 text-sm text-text-muted">
              Provide your credentials to enable this integration. All secrets are encrypted with AES-256 via AWS KMS.
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
                {error}
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-muted">Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full rounded-lg border border-border bg-bg-subtle px-3 py-2 text-sm text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="source">Source Code</option>
                    <option value="cloud">Cloud</option>
                    <option value="iac">Infrastructure as Code</option>
                    <option value="destination">Destination</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-muted">Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. GitHub, AWS, Terraform..."
                    className="w-full rounded-lg border border-border bg-bg-subtle px-3 py-2 text-sm text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-muted">
                  API Key / Token {editingId && <span className="text-text-dim">(leave blank to keep existing)</span>}
                </label>
                <input
                  type="password"
                  value={formToken}
                  onChange={(e) => setFormToken(e.target.value)}
                  placeholder="Paste your token here..."
                  className="w-full rounded-lg border border-border bg-bg-subtle px-3 py-2 text-sm text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-muted">Endpoint URL (optional)</label>
                <input
                  type="url"
                  value={formEndpoint}
                  onChange={(e) => setFormEndpoint(e.target.value)}
                  placeholder="https://gitlab.company.com"
                  className="w-full rounded-lg border border-border bg-bg-subtle px-3 py-2 text-sm text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button className="flex items-center gap-1 text-xs text-text-dim hover:text-text-muted">
                <ExternalLink size={12} />
                Setup guide
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSetupModal(false)}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-bg-card-hover hover:text-text"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition-all hover:shadow-md hover:shadow-primary/30 disabled:opacity-50"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {editingId ? 'Update' : 'Test & Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
