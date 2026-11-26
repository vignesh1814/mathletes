"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";

export function Toast({ message, tone = "info", onDone }: { message: string | null; tone?: "info" | "error" | "success"; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => done.current(), 4000);
    return () => clearTimeout(t);
  }, [message]);
  const dot = tone === "error" ? "var(--c-red)" : tone === "success" ? "var(--c-green)" : "var(--accent)";
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-50 max-w-[calc(100vw-32px)]">
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35, ease: [0.2, 1.4, 0.4, 1] }}
            className="pointer-events-auto flex max-w-[380px] items-start gap-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-[14px] leading-[1.5] text-[var(--fg)]"
          >
            <i aria-hidden className="mt-[7px] inline-block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: dot }} />
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
