import { useReveal } from '../../hooks/useReveal';

const features = [
  {
    title: '24/7 Autonomous Monitoring',
    desc: 'Watches every commit, PR, and infrastructure change around the clock. Your docs update while your team sleeps.',
    icon: (
      <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="14" cy="14" r="10" />
        <path d="M14 8v6l4 2" />
      </svg>
    ),
  },
  {
    title: 'Live Data-Flow Diagrams',
    desc: 'Auto-generates data-flow diagrams showing how data moves between services, databases, APIs, and external systems.',
    icon: (
      <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 14h6l3-9 4 18 3-9h6" />
      </svg>
    ),
  },
  {
    title: 'Enterprise Architecture Maps',
    desc: 'Generates TOGAF-aligned architecture diagrams — from business capability maps to technology reference models.',
    icon: (
      <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="3" y="3" width="22" height="22" rx="4" />
        <path d="M9 9h10M9 14h7M9 19h10" />
      </svg>
    ),
  },
  {
    title: 'Change Impact Analysis',
    desc: 'Instantly understand the blast radius of any code or infra change — which services, data flows, and teams are affected.',
    icon: (
      <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M3 14l7-7 5 5 10-10" />
        <path d="M18 4h7v7" />
      </svg>
    ),
  },
  {
    title: 'Multi-Cloud & Hybrid',
    desc: 'Supports AWS, Azure, GCP, and on-prem. Maps cross-cloud dependencies and hybrid architecture flows.',
    icon: (
      <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M14 3v22M3 14h22" />
        <circle cx="14" cy="14" r="11" />
      </svg>
    ),
  },
  {
    title: 'Publish Anywhere',
    desc: 'Push generated docs to Confluence, Notion, GitHub Wiki, or your own portal via webhooks and API.',
    icon: (
      <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M5 14a9 9 0 0 1 18 0" />
        <path d="M8 14a6 6 0 0 1 12 0" />
        <circle cx="14" cy="14" r="2" fill="currentColor" />
      </svg>
    ),
  },
];

function FeatureCard({
  title,
  desc,
  icon,
  delay,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  delay: string;
}) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal ${delay} cursor-pointer rounded-xl border border-border bg-bg-card p-9 transition-all duration-300 hover:-translate-y-1 hover:border-border-light hover:bg-bg-card-hover hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)]`}
    >
      <div className="mb-5 flex h-[52px] w-[52px] items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary-light">
        {icon}
      </div>
      <h3 className="mb-2.5 text-lg font-bold">{title}</h3>
      <p className="text-sm leading-relaxed text-text-muted">{desc}</p>
    </div>
  );
}

export default function Features() {
  const headerRef = useReveal();
  const delays = ['', 'reveal-delay-1', 'reveal-delay-2', '', 'reveal-delay-1', 'reveal-delay-2'];

  return (
    <section className="py-[120px]" id="features">
      <div className="mx-auto max-w-[1200px] px-6">
        <div ref={headerRef} className="reveal mx-auto mb-16 max-w-[700px] text-center">
          <span className="inline-block rounded-full border border-primary/25 bg-primary/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-light">
            Features
          </span>
          <h2 className="mt-4 text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-tight">
            Documentation That Never Falls Behind
          </h2>
          <p className="mt-4 text-lg text-text-muted">
            EntArchBot eliminates stale docs by continuously monitoring your codebase and infrastructure, then
            auto-generating accurate, beautiful documentation.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <FeatureCard key={f.title} {...f} delay={delays[i]} />
          ))}
        </div>
      </div>
    </section>
  );
}
