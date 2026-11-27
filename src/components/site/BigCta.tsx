import Link from "next/link";
import { Container } from "@/components/site/PageHeader";

/** The closing call to action on most pages: one line, as big as the page allows. */
export function BigCta({ href = "/join", children = "Join Mathletes" }: { href?: string; children?: React.ReactNode }) {
  return (
    <section className="border-t border-[var(--border)]">
      <Container>
        <Link href={href} className="group flex items-center justify-between gap-6 py-16 sm:py-24">
          <span className="text-[clamp(44px,9vw,140px)] font-[780] leading-[0.9] tracking-[-0.05em] [font-stretch:115%]">{children}</span>
          <span
            aria-hidden
            className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[var(--border-strong)] text-[24px] transition-[background-color,color,transform] duration-300 group-hover:-rotate-45 group-hover:bg-[var(--fg)] group-hover:text-[var(--ink)] sm:h-24 sm:w-24 sm:text-[36px]"
          >
            →
          </span>
        </Link>
      </Container>
    </section>
  );
}
