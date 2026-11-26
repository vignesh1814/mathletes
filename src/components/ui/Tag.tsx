const COLORS = ["--c-blue", "--c-orange", "--c-yellow", "--c-purple", "--c-green", "--c-cyan", "--c-red"] as const;

export type TagColor = "blue" | "orange" | "yellow" | "purple" | "green" | "cyan" | "red";

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Stable colour for a label (toolbox, event type) from the MATLAB colour order. */
export function colorFor(label: string): string {
  return `var(${COLORS[hash(label) % COLORS.length]})`;
}

export function Tag({ children, color, label }: { children: React.ReactNode; color?: TagColor; label?: string }) {
  const c = color ? `var(--c-${color})` : colorFor(label ?? String(children));
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[12.5px] font-medium leading-none text-[var(--fg-2)]">
      <i aria-hidden className="inline-block h-[7px] w-[7px] rounded-full" style={{ background: c }} />
      {children}
    </span>
  );
}

export { hash };
