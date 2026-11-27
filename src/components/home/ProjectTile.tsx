import Link from "next/link";
import { FigureCover } from "@/components/ui/FigureCover";
import { Photo } from "@/components/ui/Photo";
import { projectPhotos, scenes } from "@/content/photos";
import type { Project } from "@/content/site";

/** Image-first project card: the picture carries it, two short lines underneath. */
export function ProjectTile({ p, large = false }: { p: Project; large?: boolean }) {
  const key = projectPhotos[p.slug];
  const photo = key ? scenes[key] : null;
  return (
    <Link href={`/projects/${p.slug}`} className="zoom-on-hover group block focus-visible:outline-offset-4">
      <div className={`relative overflow-hidden rounded-2xl ${large ? "aspect-[4/3] lg:aspect-[16/11]" : "aspect-[4/3]"}`}>
        {photo ? (
          <Photo photo={photo} width={large ? 1400 : 900} className="absolute inset-0" />
        ) : (
          <FigureCover seed={p.slug} w={320} h={240} className="absolute inset-0 h-full w-full" />
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[12px] text-white/90 backdrop-blur-md">
          {p.toolboxes[0]}
        </span>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className={`font-semibold tracking-[-0.02em] ${large ? "text-[clamp(20px,2vw,26px)]" : "text-[18px]"} leading-[1.2]`}>
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-[var(--ease-out)] group-hover:bg-[length:100%_1px]">
            {p.title}
          </span>
        </h3>
        <span className="shrink-0 font-mono text-[12px] text-[var(--muted)]">{p.year}</span>
      </div>
    </Link>
  );
}
