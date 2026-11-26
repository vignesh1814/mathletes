// Minimal stand-ins for next/* modules so the landing page can be bundled
// into a single static HTML file for sharing previews.
import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";

// internal routes become hash routes: "/events" -> "#events", "/" -> "#home"
function toHash(href: string) {
  if (!href.startsWith("/")) return href;
  const [path, frag] = href.slice(1).split("#");
  return frag && !path ? `#${frag}` : `#${path || "home"}`;
}

export function usePathname() {
  const [path, setPath] = useState(() => currentPath());
  useEffect(() => {
    const on = () => setPath(currentPath());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return path;
}

export function currentPath() {
  const h = typeof location === "undefined" ? "" : location.hash.slice(1);
  return !h || h === "home" ? "/" : `/${h}`;
}

export function Link({ href, children, ...rest }: { href: string; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={toHash(href)} {...rest}>
      {children}
    </a>
  );
}

export function Image({ fill, priority, sizes, ...rest }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean }) {
  void priority;
  void sizes;
  const style = fill ? { position: "absolute" as const, inset: 0, width: "100%", height: "100%" } : undefined;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...rest} style={style} />;
}

export function dynamic<P extends object>(loader: () => Promise<{ default: ComponentType<P> } | ComponentType<P>>) {
  const L = lazy(async () => {
    const m = await loader();
    return "default" in m ? m : { default: m };
  });
  return function Dynamic(props: P) {
    return (
      <Suspense fallback={null}>
        <L {...props} />
      </Suspense>
    );
  };
}
