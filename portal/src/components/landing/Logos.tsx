const logos = ['GitHub', 'GitLab', 'Terraform', 'AWS', 'Azure', 'GCP', 'Kubernetes', 'Confluence'];

export default function Logos() {
  return (
    <section className="border-y border-border py-12">
      <div className="mx-auto max-w-[1200px] px-6">
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.1em] text-text-dim">
          Integrates with your stack
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
          {logos.map((name) => (
            <span
              key={name}
              className="cursor-default text-[0.95rem] font-semibold tracking-wide text-text-dim transition-colors duration-200 hover:text-text-muted"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
