import { useState, type FormEvent } from 'react';
import { useReveal } from '../../hooks/useReveal';

export default function CtaSection() {
  const ref = useReveal();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <section className="bg-bg-subtle py-[120px]" id="cta">
      <div className="mx-auto max-w-[1200px] px-6">
        <div ref={ref} className="reveal mx-auto max-w-[680px] text-center">
          <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-tight">
            Stop Writing Docs Manually.
            <br />
            <span className="gradient-text">Let the Bot Handle It.</span>
          </h2>
          <p className="mt-4 text-lg text-text-muted">
            Book a personalized demo with our team. We&apos;ll walk you through the platform, estimate your token
            usage, and get you onboarded with white-glove support.
          </p>

          {submitted ? (
            <div className="mx-auto mt-9 flex max-w-[500px] items-center justify-center gap-2.5 rounded-lg border border-success/25 bg-success/10 px-7 py-4 text-sm font-semibold text-success">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="10" cy="10" r="8" />
                <path d="M7 10l2 2 4-4" />
              </svg>
              Demo requested! Our team will reach out to <strong>{email}</strong> within 1 business day.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-9 flex max-w-[500px] flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your work email"
                className="flex-1 rounded-lg border border-border-light bg-bg-card px-5 py-3.5 text-[0.95rem] text-text outline-none transition-colors duration-200 placeholder:text-text-dim focus:border-primary focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-gradient-to-r from-primary to-accent px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/35 transition-all duration-250 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/50"
              >
                Request a Demo
              </button>
            </form>
          )}

          <p className="mt-4 text-sm text-text-dim">
            For teams of 50+ employees &middot; White-glove onboarding included &middot; Custom credit plans available
          </p>
        </div>
      </div>
    </section>
  );
}
