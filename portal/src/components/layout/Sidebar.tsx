import { NavLink } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import {
  LayoutDashboard,
  Plug,
  Bot,
  BarChart3,
  Settings,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useState } from 'react';
import { NAV_ITEMS, APP_NAME } from '../../lib/constants';

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  Plug,
  Bot,
  BarChart3,
  Settings,
};

export default function Sidebar() {
  const { user, logout } = useAuth0();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`flex h-screen flex-col border-r border-border bg-card transition-all duration-300 ${
        collapsed ? 'w-[68px]' : 'w-[260px]'
      }`}
    >
      <div className="flex h-16 items-center gap-3 border-b border-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cta">
          <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden>
            <path d="M9 11h14M9 16h10M9 21h14" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="23" cy="16" r="3" fill="#fff" opacity=".85" />
          </svg>
        </div>
        {!collapsed && <span className="text-lg font-bold tracking-tight">{APP_NAME}</span>}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'bg-cta/10 text-cta'
                    : 'text-text-muted hover:bg-card-hover hover:text-text'
                }`
              }
            >
              <Icon size={20} className="shrink-0" aria-hidden />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        {!collapsed && user && (
          <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2">
            {user.picture ? (
              <img src={user.picture} alt="" className="h-8 w-8 rounded-full" />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cta/20 text-xs font-bold text-cta">
                {user.name?.charAt(0) || 'U'}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-text-dim">{user.email}</p>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => logout({ logoutParams: { returnTo: window.location.origin + '/login' } })}
            className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-text-dim transition-colors duration-200 hover:bg-danger/10 hover:text-danger"
          >
            <LogOut size={18} aria-hidden />
            {!collapsed && <span>Sign Out</span>}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="cursor-pointer rounded-lg p-2 text-text-dim transition-colors duration-200 hover:bg-card-hover hover:text-text"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronsRight size={18} aria-hidden /> : <ChevronsLeft size={18} aria-hidden />}
          </button>
        </div>
      </div>
    </aside>
  );
}
