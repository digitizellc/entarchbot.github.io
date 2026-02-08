import { useReveal } from '../../hooks/useReveal';

const terminalLines = [
  { text: '$ entarchbot watch --repo myorg/platform', type: 'cmd', delay: '0.2s' },
  { text: 'Scanning 1,247 files across 38 services…', type: 'info', delay: '0.7s' },
  { text: 'Detected infrastructure change: terraform/vpc.tf', type: 'success', delay: '1.3s' },
  { text: 'Updated data-flow diagram: order-service → payment-api', type: 'success', delay: '1.9s' },
  { text: 'Generated 12 architecture docs in 4.2s', type: 'info', delay: '2.5s' },
  { text: 'Documentation pushed to Confluence & GitHub Wiki', type: 'accent', delay: '3.1s' },
];

export default function Hero() {
  const contentRef = useReveal();
  const termRef = useReveal();

  return (
    <header className="relative flex min-h-screen items-center overflow-hidden px-6 pt-[120px] pb-20" id="hero">
      {/* Grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at 50% 50%, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, black 30%, transparent 75%)',
        }}
      />

      <div className="relative mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-2">
        {/* Content */}
        <div ref={contentRef} className="reveal text-center lg:text-left">
          <span className="inline-block rounded-full border border-primary/25 bg-primary/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-light">
            Autonomous Documentation Bot
          </span>
          <h1 className="mt-5 text-[clamp(2.2rem,5vw,3.6rem)] font-extrabold leading-[1.1] tracking-tight">
            Your Architecture Docs,
            <br />
            <span className="gradient-text">Always Up to Date.</span>
          </h1>
          <p className="mt-6 max-w-[540px] text-lg leading-relaxed text-text-muted lg:mx-0 mx-auto">
            EntArchBot watches your source code and infrastructure 24/7 — autonomously generating and updating
            enterprise architecture diagrams, data-flow documentation, and dependency maps. Even while your team sleeps.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4 lg:justify-start">
            <a
              href="#cta"
              className="cursor-pointer rounded-lg bg-gradient-to-r from-primary to-accent px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/35 transition-all duration-250 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/50"
            >
              Request a Demo
            </a>
            <a
              href="#how-it-works"
              className="cursor-pointer rounded-lg border border-border-light px-8 py-3.5 text-base font-semibold text-text transition-colors duration-250 hover:border-primary hover:bg-primary/6 hover:text-primary-light"
            >
              See How It Works
            </a>
          </div>
          <p className="mt-4 text-sm text-text-dim">
            Built for teams of 50+ &middot; Monthly token credits &middot; Pay as you scale
          </p>
        </div>

        {/* Terminal */}
        <div ref={termRef} className="reveal reveal-delay-1">
          <div className="overflow-hidden rounded-xl border border-border bg-bg-card shadow-[0_0_0_1px_rgba(99,102,241,0.08),0_20px_60px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-2 border-b border-border bg-white/3 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-[#ef4444]" />
              <span className="h-3 w-3 rounded-full bg-[#f59e0b]" />
              <span className="h-3 w-3 rounded-full bg-[#22c55e]" />
              <span className="ml-auto font-mono text-xs text-text-dim">entarchbot — live</span>
            </div>
            <div className="p-5 font-mono text-[0.82rem] leading-[1.9]">
              {terminalLines.map((line, i) => (
                <div
                  key={i}
                  className={`terminal-line ${
                    line.type === 'cmd'
                      ? 'text-text-muted'
                      : line.type === 'success'
                        ? 'text-success'
                        : line.type === 'accent'
                          ? 'text-accent-light'
                          : 'text-text-muted'
                  }`}
                  style={{ animationDelay: line.delay }}
                >
                  {line.type === 'cmd' ? (
                    <>
                      <span className="mr-2 text-accent">$</span>
                      {line.text.slice(2)}
                    </>
                  ) : (
                    line.text
                  )}
                </div>
              ))}
              <div className="terminal-line text-text-muted" style={{ animationDelay: '3.7s' }}>
                <span className="mr-2 text-accent">$</span>
                <span className="inline-block animate-[blink_1s_step-end_infinite] text-accent">|</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div
        className="absolute bottom-8 left-1/2 animate-[float_2.5s_ease-in-out_infinite] text-text-dim"
        aria-hidden
      >
        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14m-7-7 7 7 7-7" />
        </svg>
      </div>
    </header>
  );
}
