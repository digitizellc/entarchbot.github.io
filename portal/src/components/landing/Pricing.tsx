import { useReveal } from '../../hooks/useReveal';

const plans = [
  {
    name: 'Growth',
    price: '490',
    credits: '50,000 tokens/mo included',
    features: [
      'Up to 20 repos',
      'Architecture & data-flow diagrams',
      'Hourly scan cycles',
      'GitHub Wiki & Confluence export',
      'Email support',
      'Overage: $0.012 / token',
    ],
    featured: false,
    cta: 'Request Demo',
  },
  {
    name: 'Scale',
    price: '1,490',
    credits: '200,000 tokens/mo included',
    features: [
      'Unlimited repos',
      'Real-time continuous monitoring',
      'Change impact analysis',
      'Multi-destination publishing',
      'Priority support & onboarding',
      'Overage: $0.009 / token',
    ],
    featured: true,
    cta: 'Request Demo',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    credits: 'Unlimited tokens \u00B7 volume pricing',
    features: [
      'Everything in Scale',
      'Multi-cloud & hybrid support',
      'TOGAF-aligned models',
      'SSO, RBAC & audit logs',
      'Custom integrations & SLAs',
      'Dedicated success manager',
    ],
    featured: false,
    cta: 'Contact Sales',
  },
];

const explainers = [
  {
    title: 'Continuous scanning',
    desc: 'Credits consumed per scan cycle based on repo size & complexity',
    icon: (
      <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
  },
  {
    title: 'Transparent metering',
    desc: 'Real-time dashboard shows credit usage, burn rate & projected costs',
    icon: (
      <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 12h4l3-8 4 16 3-8h4" />
      </svg>
    ),
  },
  {
    title: 'Overage billing',
    desc: 'Go over your plan? Extra credits billed automatically at a per-unit rate',
    icon: (
      <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M12 2v4m0 12v4m-7-7H1m22 0h-4m-2.3-5.7 2.8-2.8M4.5 19.5l2.8-2.8m0-9.4L4.5 4.5m15 15-2.8-2.8" />
      </svg>
    ),
  },
];

export default function Pricing() {
  const headerRef = useReveal();
  const explainerRef = useReveal();
  const footnoteRef = useReveal();

  return (
    <section className="py-[120px]" id="pricing">
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Header */}
        <div ref={headerRef} className="reveal mx-auto mb-16 max-w-[700px] text-center">
          <span className="inline-block rounded-full border border-primary/25 bg-primary/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-light">
            Pricing
          </span>
          <h2 className="mt-4 text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-tight">
            Token Credits That Scale With You
          </h2>
          <p className="mt-4 text-lg text-text-muted">
            Each plan includes a monthly token credit allowance. The bot uses credits as it scans, analyzes, and
            generates documentation. Need more? Purchase additional credits on demand.
          </p>
        </div>

        {/* Credits explainer */}
        <div ref={explainerRef} className="reveal mx-auto mb-14 max-w-[860px]">
          <div className="grid gap-5 sm:grid-cols-3">
            {explainers.map((e) => (
              <div key={e.title} className="flex gap-3.5 rounded-lg border border-border bg-bg-card p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-light">
                  {e.icon}
                </div>
                <div>
                  <strong className="block text-sm font-bold">{e.title}</strong>
                  <span className="text-xs leading-relaxed text-text-dim">{e.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan, i) => (
            <PricingCard key={plan.name} {...plan} delay={['', 'reveal-delay-1', 'reveal-delay-2'][i]} />
          ))}
        </div>

        {/* Footnote */}
        <p ref={footnoteRef} className="reveal mx-auto mt-10 max-w-[640px] text-center text-sm text-text-dim">
          All plans require annual or monthly commitment. No free trials — we invest in a white-glove onboarding for
          every customer.{' '}
          <a href="#cta" className="cursor-pointer text-primary-light underline underline-offset-2 hover:text-accent-light">
            Talk to sales
          </a>{' '}
          to find the right fit for your team.
        </p>
      </div>
    </section>
  );
}

function PricingCard({
  name,
  price,
  credits,
  features,
  featured,
  cta,
  delay,
}: {
  name: string;
  price: string;
  credits: string;
  features: string[];
  featured: boolean;
  cta: string;
  delay: string;
}) {
  const ref = useReveal();
  const isCustom = price === 'Custom';

  return (
    <div
      ref={ref}
      className={`reveal ${delay} relative cursor-pointer rounded-2xl border p-10 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)] ${
        featured
          ? 'scale-[1.04] border-primary bg-[linear-gradient(180deg,rgba(99,102,241,0.06)_0%,var(--color-bg-card)_100%)] shadow-[0_0_0_1px_var(--color-primary),0_8px_40px_rgba(99,102,241,0.2)]'
          : 'border-border bg-bg-card'
      }`}
    >
      {featured && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-accent px-4 py-1 text-[0.72rem] font-bold uppercase tracking-wider text-white">
          Most Popular
        </span>
      )}
      <h3 className="text-lg font-bold text-text-muted">{name}</h3>
      {isCustom ? (
        <div className="gradient-text mt-2 mb-3 text-[2.4rem] font-extrabold leading-tight">Custom</div>
      ) : (
        <div className="mt-2 mb-3 text-5xl font-extrabold leading-tight">
          <span className="align-super text-2xl text-text-dim">$</span>
          {price}
          <span className="text-base font-medium text-text-dim">/mo</span>
        </div>
      )}
      <span className="mb-6 inline-block rounded-full border border-accent/20 bg-accent/8 px-4 py-1.5 text-xs font-semibold text-accent-light">
        {credits}
      </span>
      <ul className="mb-7 text-left">
        {features.map((f) => (
          <li key={f} className="border-b border-border py-2 text-sm text-text-muted last:border-b-0">
            <span className="mr-2.5 font-bold text-success">&check;</span>
            {f}
          </li>
        ))}
      </ul>
      <a
        href="#cta"
        className={`block w-full cursor-pointer rounded-lg py-3 text-sm font-semibold transition-all duration-250 ${
          featured
            ? 'bg-gradient-to-r from-primary to-accent text-white shadow-md shadow-primary/35 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/50'
            : 'border border-border-light text-text hover:border-primary hover:bg-primary/6 hover:text-primary-light'
        }`}
      >
        {cta}
      </a>
    </div>
  );
}
