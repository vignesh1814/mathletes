export { usePathname } from "./shims";
export function notFound(): never {
  throw new Error("not found");
}
export function useRouter() {
  return {
    push: (href: string) => {
      location.hash = href.replace(/^\//, "") || "home";
    },
    replace: (href: string) => {
      location.hash = href.replace(/^\//, "") || "home";
    },
    back: () => history.back(),
    refresh: () => {},
  };
}
