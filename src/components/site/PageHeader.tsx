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
    <Container className="pb-14 pt-20 sm:pb-20 sm:pt-32">
      <Reveal>
        <p className="t-eyebrow">{eyebrow}</p>
        <h1 className="t-page mt-6 max-w-[14ch]">{title}</h1>
        {(lede || actions) && (
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            {lede && <div className="t-lede">{lede}</div>}
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>
        )}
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
  aside,
}: {
  eyebrow?: string;
  title?: string;
  lede?: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
  className?: string;
  /** a link or button set on the right of the heading */
  aside?: React.ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-24 py-20 sm:py-32 ${className}`}>
      <Container>
        {(eyebrow || title) && (
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
            <div>
              {eyebrow && <p className="t-eyebrow">{eyebrow}</p>}
              {title && <h2 className="t-display mt-4 max-w-[16ch]">{title}</h2>}
              {lede && <div className="t-lede mt-5">{lede}</div>}
            </div>
            {aside}
          </Reveal>
        )}
        {children}
      </Container>
    </section>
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
