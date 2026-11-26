// Shared scroll progress for the landing hero: 0 while the hero fills the
// screen, 1 once it has scrolled out. Written by HeroScroll, read every frame
// by the 3D scene (no React re-renders).
type Listener = (p: number) => void;

export const heroScroll = {
  p: 0,
  listeners: new Set<Listener>(),
  set(p: number) {
    this.p = p;
    this.listeners.forEach((l) => l(p));
  },
  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  },
};
