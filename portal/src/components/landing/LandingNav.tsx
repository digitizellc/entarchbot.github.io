import { useState, useEffect } from 'react';
import { APP_NAME } from '../../lib/constants';

const links = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Pricing', href: '#pricing' },
];

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-bg/85 shadow-[0_1px_0_var(--color-border)] backdrop-blur-2xl py-2.5'
          : 'py-4'
      }`}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 text-xl font-bold">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
            <rect width="32" height="32" rx="8" fill="url(#nav-grad)" />
            <path d="M9 11h14M9 16h10M9 21h14" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            <circle cx="23" cy="16" r="3" fill="#fff" opacity=".85" />
            <defs>
              <linearGradient id="nav-grad" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
          {APP_NAME}
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="cursor-pointer text-sm font-medium text-text-muted transition-colors duration-200 hover:text-text"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <a
            href="/login"
            className="hidden cursor-pointer rounded-lg bg-gradient-to-r from-primary to-accent px-5 py-2 text-sm font-semibold text-white shadow-md shadow-primary/35 transition-all duration-250 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/50 sm:inline-flex"
          >
            Login / Sign Up
          </a>

          {/* Hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex cursor-pointer flex-col gap-[5px] p-1 md:hidden"
            aria-label="Toggle menu"
          >
            <span className="block h-0.5 w-[22px] rounded-full bg-text transition-all duration-300" />
            <span className="block h-0.5 w-[22px] rounded-full bg-text transition-all duration-300" />
            <span className="block h-0.5 w-[22px] rounded-full bg-text transition-all duration-300" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="absolute inset-x-0 top-full border-b border-border bg-bg/95 backdrop-blur-2xl md:hidden">
          <ul className="flex flex-col gap-4 p-6">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="cursor-pointer text-sm font-medium text-text-muted transition-colors hover:text-text"
                >
                  {l.label}
                </a>
              </li>
            ))}

            <li>
              <a
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="inline-flex cursor-pointer rounded-lg bg-gradient-to-r from-primary to-accent px-5 py-2 text-sm font-semibold text-white"
              >
                Login / Sign Up
              </a>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
}
