import { Reveal } from "@/components/ui/Reveal";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-4 sm:px-8 ${className}`}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  lede,
  actions,
}: {
  eyebrow: string;
  title: string;
  lede?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <Container className="pb-12 pt-16 sm:pt-24">
      <Reveal>
        <p className="t-eyebrow">{eyebrow}</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <h1 className="t-page max-w-[18ch]">{title}</h1>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {lede && <div className="t-body mt-5">{lede}</div>}
      </Reveal>
    </Container>
  );
}

export function Section({
  eyebrow,
  title,
  lede,
  children,
  id,
  className = "",
}: {
  eyebrow?: string;
  title?: string;
  lede?: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-24 py-16 sm:py-24 ${className}`}>
      <Container>
        {(eyebrow || title) && (
          <Reveal className="mb-8">
            {eyebrow && <p className="t-eyebrow">{eyebrow}</p>}
            {title && <h2 className="t-h2 mt-3">{title}</h2>}
            {lede && <div className="t-body mt-3">{lede}</div>}
          </Reveal>
        )}
        {children}
      </Container>
    </section>
  );
}

export function SampleBadge() {
  return (
    <span
      title="Demo entry for the prototype. Replace with real club data before launch."
      className="inline-flex items-center rounded-full border border-dashed border-[var(--c-orange)] px-2 py-[3px] text-[11px] font-medium leading-none text-[var(--c-orange)]"
    >
      Sample
    </span>
  );
}

export function SourceLink({ href }: { href?: string }) {
  if (!href) return null;
  const host = new URL(href).hostname.replace(/^www\./, "");
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-[12.5px] text-[var(--muted)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--fg)]">
      Source: {host}
    </a>
  );
}

export function Empty({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-6">
      <p className="font-semibold">{title}</p>
      <div className="mt-1.5 text-[14.5px] leading-[1.6] text-[var(--muted)]">{children}</div>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
