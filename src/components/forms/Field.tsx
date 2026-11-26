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
      <label htmlFor={id} className="text-[13.5px] font-medium leading-none text-[var(--fg)]">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[12.5px] text-[var(--c-red)]">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-[12.5px] text-[var(--muted)]">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-2.5 text-[15px] text-[var(--fg)] transition-[border-color,box-shadow] duration-150 placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_rgba(58,155,224,.25)] focus:outline-none aria-[invalid=true]:border-[var(--c-red)]";
