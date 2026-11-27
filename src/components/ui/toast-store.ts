"use client";

type T = { id: number; message: string; tone: "info" | "error" | "success" };
let current: T | null = null;
let n = 0;
const subs = new Set<(t: T | null) => void>();

/** Fire-and-forget toast from anywhere: toast("Saved", "success"). */
export function toast(message: string, tone: T["tone"] = "success") {
  current = { id: ++n, message, tone };
  subs.forEach((s) => s(current));
}
export function clearToast(id: number) {
  if (current?.id === id) {
    current = null;
    subs.forEach((s) => s(null));
  }
}
export function subscribeToast(fn: (t: T | null) => void) {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}
