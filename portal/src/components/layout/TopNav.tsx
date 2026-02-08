import { useLocation } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';

const titleMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/integrations': 'Integrations',
  '/bot': 'Bot',
  '/usage': 'Usage & Billing',
  '/settings': 'Settings',
};

export default function TopNav() {
  const { pathname } = useLocation();
  const title = titleMap[pathname] || 'EntArchBot';

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-bg px-6 lg:px-8">
      <h1 className="text-lg font-bold tracking-tight">{title}</h1>
      <div className="flex items-center gap-3">
        {/* Search */}
        <button className="flex h-9 items-center gap-2 rounded-lg border border-border bg-bg-subtle px-3 text-sm text-text-dim transition-colors hover:border-border-light hover:text-text-muted">
          <Search size={16} />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="ml-2 hidden rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-text-dim sm:inline">
            /
          </kbd>
        </button>
        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-text-dim transition-colors hover:bg-bg-card-hover hover:text-text">
          <Bell size={20} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
        </button>
      </div>
    </header>
  );
}
