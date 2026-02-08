import { useReveal } from '../../hooks/useReveal';

interface Node {
  label: string;
  col: number;
  row: number;
  kind: 'source' | 'gateway' | 'service' | 'data';
}

const nodes: Node[] = [
  { label: 'Frontend App', col: 1, row: 1, kind: 'source' },
  { label: 'Mobile App', col: 3, row: 1, kind: 'source' },
  { label: '3rd-Party API', col: 5, row: 1, kind: 'source' },
  { label: 'API Gateway', col: 3, row: 2, kind: 'gateway' },
  { label: 'Order Service', col: 1, row: 3, kind: 'service' },
  { label: 'Payment Service', col: 3, row: 3, kind: 'service' },
  { label: 'User Service', col: 5, row: 3, kind: 'service' },
  { label: 'PostgreSQL', col: 1, row: 4, kind: 'data' },
  { label: 'Redis Cache', col: 3, row: 4, kind: 'data' },
  { label: 'MongoDB', col: 5, row: 4, kind: 'data' },
];

const kindStyles: Record<Node['kind'], string> = {
  source: 'border-primary/25 bg-primary/12 text-primary-light',
  gateway: 'border-warning/25 bg-warning/12 text-warning',
  service: 'border-accent/25 bg-accent/12 text-accent-light',
  data: 'border-success/25 bg-success/12 text-success',
};

const kindIcons: Record<Node['kind'], string> = {
  source: '\u{1F4BB}',
  gateway: '\u26A1',
  service: '\u{1F4E6}',
  data: '\u{1F5C3}',
};

const lines = [
  { x1: 100, y1: 80, x2: 300, y2: 160, delay: 0 },
  { x1: 300, y1: 80, x2: 300, y2: 160, delay: 0.5 },
  { x1: 500, y1: 80, x2: 300, y2: 160, delay: 1 },
  { x1: 300, y1: 200, x2: 100, y2: 270, delay: 0.5 },
  { x1: 300, y1: 200, x2: 300, y2: 270, delay: 0 },
  { x1: 300, y1: 200, x2: 500, y2: 270, delay: 1 },
  { x1: 100, y1: 320, x2: 100, y2: 370, delay: 0 },
  { x1: 300, y1: 320, x2: 300, y2: 370, delay: 0.5 },
  { x1: 500, y1: 320, x2: 500, y2: 370, delay: 1 },
];

export default function ArchitectureDiagram() {
  const headerRef = useReveal();
  const diagramRef = useReveal();

  return (
    <section className="py-[120px]" id="architecture">
      <div className="mx-auto max-w-[1200px] px-6">
        <div ref={headerRef} className="reveal mx-auto mb-16 max-w-[700px] text-center">
          <span className="inline-block rounded-full border border-primary/25 bg-primary/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-light">
            See It In Action
          </span>
          <h2 className="mt-4 text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-tight">
            Auto-Generated Architecture View
          </h2>
          <p className="mt-4 text-lg text-text-muted">
            A live preview of what EntArchBot produces from your codebase.
          </p>
        </div>

        <div ref={diagramRef} className="reveal mx-auto max-w-[700px]">
          <div className="relative grid grid-cols-5 grid-rows-[repeat(4,80px)] gap-4 overflow-hidden rounded-2xl border border-border bg-bg-card p-10 sm:p-10 max-sm:grid-rows-[repeat(4,70px)] max-sm:gap-2.5 max-sm:p-6">
            {nodes.map((n) => (
              <div
                key={n.label}
                className={`z-[2] flex flex-col items-center justify-center gap-1 rounded-lg border p-2 text-center text-[0.72rem] font-semibold transition-transform duration-300 hover:scale-[1.08] cursor-pointer ${kindStyles[n.kind]}`}
                style={{ gridColumn: n.col, gridRow: n.row }}
              >
                <span className="text-xl">{kindIcons[n.kind]}</span>
                <span>{n.label}</span>
              </div>
            ))}

            {/* Animated SVG lines */}
            <svg
              className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
              viewBox="0 0 600 400"
              preserveAspectRatio="none"
              aria-hidden
            >
              {lines.map((l, i) => (
                <line
                  key={i}
                  x1={l.x1}
                  y1={l.y1}
                  x2={l.x2}
                  y2={l.y2}
                  stroke="rgba(99,102,241,0.3)"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                  style={{
                    animation: 'dashMove 2s linear infinite',
                    animationDelay: `${l.delay}s`,
                  }}
                />
              ))}
            </svg>
          </div>
          <p className="mt-4 text-center text-sm text-text-dim">
            Automatically discovered microservice architecture with data-flow connections
          </p>
        </div>
      </div>
    </section>
  );
}
