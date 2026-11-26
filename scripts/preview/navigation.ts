export { usePathname } from "./shims";
export function notFound(): never {
  throw new Error("not found");
}
