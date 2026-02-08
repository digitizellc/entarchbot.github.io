import { useReveal } from '../../hooks/useReveal';

const steps = [
  {
    title: 'Connect Your Repos & Infra',
    desc: 'Link your GitHub, GitLab, or Bitbucket repos. Connect your cloud provider (AWS, Azure, GCP) and IaC tools like Terraform or Pulumi.',
  },
  {
    title: 'Bot Scans & Understands',
    desc: "EntArchBot analyzes your source code, API contracts, database schemas, infrastructure configs, and CI/CD pipelines to build a complete architecture model.",
  },
  {
    title: 'Docs Auto-Update on Every Change',
    desc: 'When code or infrastructure changes, the bot detects it, regenerates affected documentation, and publishes it — all autonomously, 24/7.',
  },
];

export default function HowItWorks() {
  const headerRef = useReveal();

  return (
    <section className="bg-bg-subtle py-[120px]" id="how-it-works">
      <div className="mx-auto max-w-[1200px] px-6">
        <div ref={headerRef} className="reveal mx-auto mb-16 max-w-[700px] text-center">
          <span className="inline-block rounded-full border border-primary/25 bg-primary/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-light">
            How It Works
          </span>
          <h2 className="mt-4 text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-tight">
            Three Steps to Living Documentation
          </h2>
          <p className="mt-4 text-lg text-text-muted">
            Set it up once and never worry about stale docs again.
          </p>
        </div>

        <div className="relative mx-auto flex max-w-[700px] flex-col">
          {/* Connecting line */}
          <div
            className="absolute left-7 top-14 bottom-14 w-0.5 rounded-full bg-gradient-to-b from-primary to-accent"
            aria-hidden
          />
          {steps.map((step, i) => (
            <Step key={step.title} index={i} {...step} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Step({ index, title, desc }: { index: number; title: string; desc: string }) {
  const ref = useReveal();
  const delays = ['', 'reveal-delay-1', 'reveal-delay-2'];

  return (
    <div ref={ref} className={`reveal ${delays[index]} flex items-start gap-7 py-7`}>
      <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-xl font-extrabold text-white">
        {index + 1}
      </div>
      <div>
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-text-muted">{desc}</p>
      </div>
    </div>
  );
}
