import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { FigureCover } from "@/components/ui/FigureCover";
import { Photo } from "@/components/ui/Photo";
import { projectImage } from "@/content/photos";
import { Spotlight } from "@/components/ui/Spotlight";
import { Tag } from "@/components/ui/Tag";
import { team, type Project } from "@/content/site";

export function ProjectCard({ p, tall = false }: { p: Project; tall?: boolean }) {
  const lead = team.find((t) => t.name === p.authors[0]);
  const photo = projectImage(p);
  return (
    <Spotlight as="article" className="h-full" innerClassName="flex h-full flex-col">
      <Link href={`/projects/${p.slug}`} className="flex h-full flex-col rounded-[11px] focus-visible:outline-offset-[-2px]">
        <div className={`relative mx-1.5 mt-1.5 flex-1 overflow-hidden rounded-lg bg-[var(--ink)] ${tall ? "min-h-[240px] sm:min-h-[300px]" : "min-h-[160px]"}`}>
          {photo ? (
            <Photo photo={photo} width={tall ? 1200 : 800} className="absolute inset-0" imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
          ) : (
            <FigureCover seed={p.slug} />
          )}
          {p.featured && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-[var(--fg)] px-2 py-[5px] text-[12px] font-medium leading-none text-[var(--ink)]">
              Featured
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2 px-4 pb-4 pt-3.5">
          <h3 className={`flex flex-wrap items-center gap-2 font-semibold leading-[1.3] tracking-[-0.01em] ${tall ? "text-[22px]" : "text-[17px]"}`}>
            {p.title}
          </h3>
          <p className="text-[14px] leading-[1.5] text-[var(--muted)]">{p.result}</p>
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <span className="flex items-center gap-2 text-[13px] text-[var(--fg-2)]">
              <Avatar name={p.authors[0]} size={24} />
              {p.authors[0]}
              {lead && <span className="text-[var(--muted)]">· {lead.branch}</span>}
              {p.authors.length > 1 && <span className="text-[var(--muted)]">+{p.authors.length - 1}</span>}
            </span>
            <Tag>{p.toolboxes[0]}</Tag>
          </div>
        </div>
      </Link>
    </Spotlight>
  );
}
