import { useReveal } from '../../hooks/useReveal';

const testimonials = [
  {
    quote:
      '"We used to spend days updating architecture docs after every sprint. EntArchBot does it in seconds — and the diagrams are better than what we drew manually."',
    name: 'Sarah Chen',
    role: 'VP of Engineering, Finova',
    initials: 'SC',
  },
  {
    quote:
      '"The autonomous monitoring is a game changer. I wake up to perfectly updated data-flow docs every morning — even after late-night deployments."',
    name: 'Marcus Reeves',
    role: 'Enterprise Architect, Cloudtrek',
    initials: 'MR',
  },
  {
    quote:
      '"EntArchBot found dependencies between services we didn\'t even know existed. It\'s like having a senior architect that never takes a day off."',
    name: 'Aisha Lopez',
    role: 'CTO, NexaHealth',
    initials: 'AL',
  },
];

function TestimonialCard({
  quote,
  name,
  role,
  initials,
  delay,
}: {
  quote: string;
  name: string;
  role: string;
  initials: string;
  delay: string;
}) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal ${delay} cursor-pointer rounded-xl border border-border bg-bg-card p-8 transition-all duration-300 hover:-translate-y-1 hover:border-border-light hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)]`}
    >
      <p className="mb-6 text-[0.95rem] italic leading-relaxed text-text-muted">
        <span className="mr-1 inline text-2xl leading-none align-[-0.4em] text-primary">&ldquo;</span>
        {quote.slice(1, -1)}
      </p>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-xs font-bold text-white">
          {initials}
        </div>
        <div>
          <strong className="block text-sm">{name}</strong>
          <span className="text-xs text-text-dim">{role}</span>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const headerRef = useReveal();
  const delays = ['', 'reveal-delay-1', 'reveal-delay-2'];

  return (
    <section className="bg-bg-subtle py-[120px]">
      <div className="mx-auto max-w-[1200px] px-6">
        <div ref={headerRef} className="reveal mx-auto mb-16 max-w-[700px] text-center">
          <span className="inline-block rounded-full border border-primary/25 bg-primary/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-light">
            What Teams Say
          </span>
          <h2 className="mt-4 text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-tight">
            Trusted by Architecture Teams
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <TestimonialCard key={t.name} {...t} delay={delays[i]} />
          ))}
        </div>
      </div>
    </section>
  );
}
