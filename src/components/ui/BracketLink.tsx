import Link from "next/link";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "ghost";
};

/** Link with plot-cursor corner brackets that close in on hover. */
export function BracketLink({ href, children, variant = "solid" }: Props) {
  const base =
    "group relative inline-flex items-center gap-2 px-5 py-3 text-[15px] font-semibold tracking-[-0.01em] transition-colors duration-200";
  const look =
    variant === "solid"
      ? "bg-[var(--p-yellow)] text-black hover:bg-[#fffd5c]"
      : "text-[var(--fg)] hover:text-white";
  const corner =
    "pointer-events-none absolute h-2 w-2 border-[var(--fg)] transition-all duration-200 ease-out opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100";
  return (
    <Link href={href} className={`${base} ${look}`}>
      <span className={`${corner} -left-2 -top-2 border-l border-t group-hover:-left-1 group-hover:-top-1`} />
      <span className={`${corner} -right-2 -top-2 border-r border-t group-hover:-right-1 group-hover:-top-1`} />
      <span className={`${corner} -bottom-2 -left-2 border-b border-l group-hover:-bottom-1 group-hover:-left-1`} />
      <span className={`${corner} -bottom-2 -right-2 border-b border-r group-hover:-bottom-1 group-hover:-right-1`} />
      {children}
    </Link>
  );
}
