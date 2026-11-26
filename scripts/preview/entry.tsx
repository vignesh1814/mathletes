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
        {proj ? <ProjectDetail key={path} p={proj} /> : <Page key={path} />}
      </main>
      <SiteFooter />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
