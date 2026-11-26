import Link from "next/link";

type Common = {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  size?: "md" | "sm";
  arrow?: boolean;
  className?: string;
};

export function buttonClass({ variant = "primary", size = "md", className = "" }: Omit<Common, "children" | "arrow">) {
  const base =
    "group inline-flex items-center justify-center gap-2 rounded-lg border font-medium leading-none transition-[background-color,border-color,transform] duration-150 active:scale-[.98] disabled:pointer-events-none disabled:opacity-60";
  const sz = size === "sm" ? "px-3 py-2 text-[13px]" : "px-4 py-[11px] text-[14px]";
  const look =
    variant === "primary"
      ? "border-transparent bg-[var(--fg)] text-[var(--ink)] hover:bg-white"
      : "border-[var(--border-input)] bg-[var(--surface-2)] text-[var(--fg)] hover:border-[#41475a] hover:bg-[#1d212b]";
  return `${base} ${sz} ${look} ${className}`;
}

function Arrow() {
  return (
    <span aria-hidden className="inline-block transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-[3px]">
      →
    </span>
  );
}

export function ButtonLink({ href, arrow, ...rest }: Common & { href: string }) {
  const external = /^https?:/.test(href);
  return (
    <Link href={href} className={buttonClass(rest)} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
      {rest.children}
      {arrow && <Arrow />}
    </Link>
  );
}

export function Button({ arrow, type = "button", ...rest }: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { variant, size, className, children, ...html } = rest;
  return (
    <button type={type} className={buttonClass({ variant, size, className })} {...html}>
      {children}
      {arrow && <Arrow />}
    </button>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--accent)]">
      {children}
      <Arrow />
    </Link>
  );
}
