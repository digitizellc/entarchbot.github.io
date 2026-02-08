import { useState } from 'react';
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
} from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  type: 'source' | 'cloud' | 'iac' | 'destination';
  icon: React.ElementType;
  description: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
}

const integrations: Integration[] = [
  { id: 'github', name: 'GitHub', type: 'source', icon: Github, description: 'Connect repositories via OAuth or Personal Access Token', status: 'connected', lastSync: '5 min ago' },
  { id: 'gitlab', name: 'GitLab', type: 'source', icon: Gitlab, description: 'Connect self-hosted or cloud GitLab instances', status: 'disconnected' },
  { id: 'aws', name: 'Amazon Web Services', type: 'cloud', icon: Cloud, description: 'Provide IAM Role ARN for infrastructure scanning', status: 'connected', lastSync: '1 hour ago' },
  { id: 'azure', name: 'Microsoft Azure', type: 'cloud', icon: Cloud, description: 'Connect via Service Principal credentials', status: 'disconnected' },
  { id: 'gcp', name: 'Google Cloud', type: 'cloud', icon: Cloud, description: 'Upload Service Account key for GCP scanning', status: 'disconnected' },
  { id: 'terraform', name: 'Terraform', type: 'iac', icon: Server, description: 'Point to state backend (S3, GCS, Azure Blob)', status: 'connected', lastSync: '3 hours ago' },
  { id: 'confluence', name: 'Confluence', type: 'destination', icon: FileText, description: 'Publish generated docs to Confluence spaces', status: 'disconnected' },
  { id: 'github-wiki', name: 'GitHub Wiki', type: 'destination', icon: Github, description: 'Commit documentation to GitHub Wiki repos', status: 'connected', lastSync: '5 min ago' },
];

const typeLabels: Record<string, string> = {
  source: 'Source Code',
  cloud: 'Cloud & Infrastructure',
  iac: 'Infrastructure as Code',
  destination: 'Output Destinations',
};

export default function Integrations() {
  const [showSetupModal, setShowSetupModal] = useState<string | null>(null);

  const groupedIntegrations = integrations.reduce(
    (acc, item) => {
      (acc[item.type] ||= []).push(item);
      return acc;
    },
    {} as Record<string, Integration[]>,
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Integrations</h2>
          <p className="mt-1 text-sm text-text-muted">
            Connect your code repositories, cloud accounts, and output destinations.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-dim">
          <CheckCircle2 size={16} className="text-success" aria-hidden />
          <span>
            {integrations.filter((i) => i.status === 'connected').length} of {integrations.length} connected
          </span>
        </div>
      </div>

      {Object.entries(groupedIntegrations).map(([type, items]) => (
        <div key={type}>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            {typeLabels[type]}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((integration) => {
              const Icon = integration.icon;
              return (
                <div
                  key={integration.id}
                  className="group relative rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:border-border-light hover:bg-card-hover"
                >
                  <div className="absolute right-4 top-4">
                    {integration.status === 'connected' ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">
                        <span className="h-1.5 w-1.5 rounded-full bg-success" />
                        Connected
                      </span>
                    ) : integration.status === 'error' ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-0.5 text-[11px] font-semibold text-danger">
                        <AlertCircle size={12} aria-hidden />
                        Error
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cta/10 text-cta">
                      <Icon size={20} aria-hidden />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">{integration.name}</h4>
                      {integration.lastSync && (
                        <p className="text-[11px] text-text-dim">Last synced {integration.lastSync}</p>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-text-dim">{integration.description}</p>

                  <div className="mt-4 flex items-center gap-2">
                    {integration.status === 'connected' ? (
                      <>
                        <button type="button" className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition-colors duration-200 hover:border-border-light hover:text-text">
                          <Key size={12} aria-hidden />
                          Update Credentials
                        </button>
                        <button type="button" className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-text-dim transition-colors duration-200 hover:bg-danger/10 hover:text-danger">
                          <Trash2 size={12} aria-hidden />
                          Disconnect
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSetupModal(integration.id)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-cta px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-cta/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-cta/30"
                      >
                        <Plus size={14} aria-hidden />
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {showSetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="text-lg font-bold">
              Connect {integrations.find((i) => i.id === showSetupModal)?.name}
            </h3>
            <p className="mt-1 text-sm text-text-muted">
              Provide your credentials to enable this integration. All secrets are encrypted with AES-256 via AWS KMS.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="integration-token" className="mb-1.5 block text-xs font-medium text-text-muted">API Key / Token</label>
                <input
                  id="integration-token"
                  type="password"
                  placeholder="Paste your token here..."
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-text outline-none transition-colors duration-200 focus:border-cta focus:ring-2 focus:ring-cta/20"
                />
              </div>
              <div>
                <label htmlFor="integration-endpoint" className="mb-1.5 block text-xs font-medium text-text-muted">Endpoint URL (optional)</label>
                <input
                  id="integration-endpoint"
                  type="url"
                  placeholder="https://gitlab.company.com"
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-text outline-none transition-colors duration-200 focus:border-cta focus:ring-2 focus:ring-cta/20"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button type="button" className="flex cursor-pointer items-center gap-1 text-xs text-text-dim hover:text-text-muted">
                <ExternalLink size={12} aria-hidden />
                Setup guide
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowSetupModal(null)}
                  className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-muted transition-colors duration-200 hover:bg-card-hover hover:text-text"
                >
                  Cancel
                </button>
                <button type="button" className="cursor-pointer rounded-lg bg-cta px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-cta/20 transition-all duration-200 hover:shadow-md hover:shadow-cta/30">
                  Test & Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
