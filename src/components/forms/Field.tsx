export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--muted)]">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[13px] text-[var(--muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-[var(--p-orange)]">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full border border-[var(--line-strong)] bg-[var(--panel)] px-3 py-2.5 text-[15px] text-[var(--fg)] placeholder:text-[#5f6670] focus:border-[var(--focus)] focus:outline-none aria-[invalid=true]:border-[var(--p-orange)]";
