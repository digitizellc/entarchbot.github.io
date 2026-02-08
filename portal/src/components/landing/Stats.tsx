import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';
import { useReveal } from '../../hooks/useReveal';

const stats = [
  { target: 98, suffix: '%', label: 'Doc Accuracy' },
  { target: 40, suffix: 'hrs/mo', label: 'Saved Per Team' },
  { target: 200, suffix: '+', label: 'Enterprise Customers' },
  { target: 24, suffix: '/7', label: 'Autonomous Operation' },
];

function StatItem({
  target,
  suffix,
  label,
  delay,
}: {
  target: number;
  suffix: string;
  label: string;
  delay: string;
}) {
  const { value, ref: counterRef } = useAnimatedCounter(target);
  const revealRef = useReveal();

  return (
    <div ref={revealRef} className={`reveal ${delay} text-center`}>
      <span ref={counterRef} className="gradient-text text-[clamp(2rem,4vw,3.2rem)] font-extrabold">
        {value.toLocaleString()}
      </span>
      <span className="text-[clamp(1.2rem,2vw,1.6rem)] font-bold text-text-dim">{suffix}</span>
      <span className="mt-1 block text-sm font-medium text-text-muted">{label}</span>
    </div>
  );
}

export default function Stats() {
  const delays = ['', 'reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3'];

  return (
    <section className="border-y border-border py-20">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-8 px-6 text-center sm:grid-cols-4">
        {stats.map((s, i) => (
          <StatItem key={s.label} {...s} delay={delays[i]} />
        ))}
      </div>
    </section>
  );
}
