import { SampleBadge } from "@/components/site/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Spotlight } from "@/components/ui/Spotlight";
import type { Person } from "@/content/site";

export function MemberCard({ p, large = false }: { p: Person; large?: boolean }) {
  return (
    <Spotlight as="li" innerClassName={`flex items-center gap-3.5 ${large ? "p-5" : "p-3"}`}>
      <Avatar name={p.name} size={large ? 72 : 56} />
      <div className="min-w-0">
        <h3 className={`flex flex-wrap items-center gap-2 font-semibold tracking-[-0.01em] ${large ? "text-[19px]" : "text-[16px]"}`}>
          {p.name} {p.sample && <SampleBadge />}
        </h3>
        <p className="mt-0.5 text-[13.5px] text-[var(--accent)]">{p.position}</p>
        <p className="mt-0.5 text-[13px] text-[var(--muted)]">
          {p.branch} · {p.role === "alumni" ? "alumni" : `year ${p.year}`}
        </p>
        {large && <p className="mt-2 text-[14px] text-[var(--fg-2)]">{p.focus}</p>}
      </div>
    </Spotlight>
  );
}
