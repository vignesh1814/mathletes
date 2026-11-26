export function PageHeader({ label, title, lede }: { label: string; title: string; lede?: React.ReactNode }) {
  return (
    <header className="border-b border-[var(--line)]">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-14 sm:px-8 lg:pb-14 lg:pt-20">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
        <h1 className="mt-4 max-w-[16ch] text-balance text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
          {title}
        </h1>
        {lede && <div className="mt-6 max-w-[38rem] text-[17px] leading-[1.6] text-[#c4c8ce]">{lede}</div>}
      </div>
    </header>
  );
}

export function Section({ label, children, id }: { label: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="border-b border-[var(--line)]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:py-16">
        <h2 className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--muted)] lg:col-span-3">{label}</h2>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}

export function SampleBadge() {
  return (
    <span
      title="Demo entry for the prototype. Replace with real club data before launch."
      className="inline-block border border-dashed border-[var(--p-orange)] px-1.5 py-px font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--p-orange)]"
    >
      Sample
    </span>
  );
}

export function SourceLink({ href }: { href?: string }) {
  if (!href) return null;
  const host = new URL(href).hostname.replace(/^www\./, "");
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-mono text-[11px] text-[var(--muted)] underline decoration-[var(--line-strong)] underline-offset-4 hover:text-[var(--fg)]">
      source: {host}
    </a>
  );
}

export function Empty({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-dashed border-[var(--line-strong)] p-6">
      <p className="font-semibold">{title}</p>
      <div className="mt-2 text-[15px] leading-[1.6] text-[var(--muted)]">{children}</div>
    </div>
  );
}
