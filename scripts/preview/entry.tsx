import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import Home from "@/app/page";
import About from "@/app/about/page";
import Team from "@/app/team/page";
import Projects from "@/app/projects/page";
import Events from "@/app/events/page";
import Learn from "@/app/learn/page";
import Join from "@/app/join/page";
import Contact from "@/app/contact/page";
import Privacy from "@/app/privacy/page";
import { ProjectDetail } from "@/app/projects/[slug]/page";
import { projects } from "@/content/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { usePathname } from "./shims";
import { Intro, runIntroGate } from "@/components/intro/Intro";
import { ToastHost } from "@/components/ui/ToastHost";
import { AppFrame } from "@/components/app/AppFrame";
import { Overview } from "@/components/app/sections/Overview";
import { ProfileEditor } from "@/components/app/sections/ProfileEditor";
import { SubmitWork } from "@/components/app/sections/SubmitWork";
import { MyEvents } from "@/components/app/sections/MyEvents";
import { Inbox, JoinRequests, Members, ReviewQueue } from "@/components/app/sections/Review";
import { MemberDetail } from "@/components/community/MemberDetail";

const ROUTES: Record<string, () => React.ReactNode> = {
  "/": Home,
  "/about": About,
  "/team": Team,
  "/projects": Projects,
  "/events": Events,
  "/learn": Learn,
  "/join": Join,
  "/contact": Contact,
  "/privacy": Privacy,
  "/projects/member": () => <MemberDetail kind="project" />,
  "/learn/member": () => <MemberDetail kind="article" />,
};

const APP: Record<string, () => React.ReactNode> = {
  "/app": Overview,
  "/app/profile": ProfileEditor,
  "/app/submit": SubmitWork,
  "/app/events": MyEvents,
  "/app/review/requests": JoinRequests,
  "/app/review/submissions": ReviewQueue,
  "/app/review/messages": Inbox,
  "/app/admin/members": Members,
};

function App() {
  const path = usePathname();
  const proj = path.startsWith("/projects/") ? projects.find((x) => `/projects/${x.slug}` === path) : undefined;
  const Page = ROUTES[path] ?? Home;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {proj ? (
          <ProjectDetail key={path} p={proj} />
        ) : APP[path] ? (
          <AppFrame>
            <AppPage path={path} />
          </AppFrame>
        ) : (
          <Page key={path} />
        )}
      </main>
      <SiteFooter />
      <Intro />
      <ToastHost />
    </div>
  );
}

function AppPage({ path }: { path: string }) {
  const P = APP[path];
  return <P key={path} />;
}

runIntroGate();
createRoot(document.getElementById("root")!).render(<App />);
