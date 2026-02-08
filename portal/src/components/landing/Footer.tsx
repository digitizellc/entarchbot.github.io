import { APP_NAME } from '../../lib/constants';

const columns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'How It Works', href: '#how-it-works' },
      { label: 'Changelog', href: '#' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '#' },
      { label: 'API Reference', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'Community', href: '#' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Contact', href: '#' },
      { label: 'Privacy', href: '#' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border pt-20 pb-8">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 sm:grid-cols-[1.5fr_repeat(3,1fr)]">
        {/* Brand */}
        <div>
          <a href="#" className="flex items-center gap-2.5 text-lg font-bold">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden>
              <rect width="32" height="32" rx="8" fill="url(#footer-grad)" />
              <path d="M9 11h14M9 16h10M9 21h14" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <circle cx="23" cy="16" r="3" fill="#fff" opacity=".85" />
              <defs>
                <linearGradient id="footer-grad" x1="0" y1="0" x2="32" y2="32">
                  <stop stopColor="#6366f1" />
                  <stop offset="1" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            {APP_NAME}
          </a>
          <p className="mt-3 text-sm text-text-dim">Autonomous enterprise architecture documentation.</p>
        </div>

        {/* Link columns */}
        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.08em] text-text-muted">{col.title}</h4>
            <div className="flex flex-col gap-1">
              {col.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="cursor-pointer py-1 text-sm text-text-dim transition-colors duration-200 hover:text-text"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-12 max-w-[1200px] border-t border-border px-6 pt-6 text-xs text-text-dim">
        &copy; 2026 {APP_NAME}. All rights reserved.
      </div>
    </footer>
  );
}
