export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {items.map((it) => (
        <details key={it.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3 text-[15.5px] font-medium [&::-webkit-details-marker]:hidden">
            {it.q}
            <span aria-hidden className="text-[18px] leading-none text-[var(--muted)] transition-transform duration-200 group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="pb-4 pr-8 text-[14.5px] leading-[1.6] text-[var(--fg-2)]">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
