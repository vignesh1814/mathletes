import type { Metadata } from "next";
import { Empty, PageHeader, Section } from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { projects } from "@/content/site";
import { ProjectBrowser } from "./ProjectBrowser";
import { MemberProjects } from "@/components/community/MemberWork";

export const metadata: Metadata = { title: "Projects · Mathletes" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title="What members built."
        actions={
          <ButtonLink href="/app/submit" variant="secondary" arrow>
            Submit a project
          </ButtonLink>
        }
      />
      <Section className="!pt-0">
        {projects.length ? (
          <ProjectBrowser projects={[...projects].sort((a, b) => b.year - a.year)} />
        ) : (
          <Empty title="No projects yet">Members submit projects from their profile once they join.</Empty>
        )}
        <MemberProjects />
      </Section>
    </>
  );
}
