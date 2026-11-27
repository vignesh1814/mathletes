"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, MailIcon } from "@/components/ui/Icons";

/** "Drop a mail" tile: the address large, with copy and open-in-mail actions. */
export function MailTile({ email }: { email: string | null }) {
  const [copied, setCopied] = useState(false);
  if (!email)
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-5 sm:p-6">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-[var(--accent)]">
          <MailIcon size={15} /> Club inbox
        </p>
        <p className="mt-2 text-[20px] font-[650] tracking-[-0.02em]">Being set up</p>
        <p className="mt-1.5 max-w-[44ch] text-[14.5px] leading-[1.6] text-[var(--muted)]">
          Until the club address is live, the form on this page reaches the core team directly.
        </p>
      </div>
    );
  return (
    <div className="group/mail rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] sm:p-6">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-[var(--accent)]">
        <MailIcon size={15} /> Drop a mail
      </p>
      <a href={`mailto:${email}`} className="mt-2 block break-all text-[clamp(22px,3vw,32px)] font-[650] leading-[1.1] tracking-[-0.03em] hover:text-white">
        {email}
      </a>
      <div className="mt-4 flex gap-2">
        <a href={`mailto:${email}`} className="rounded-lg bg-[var(--fg)] px-3 py-2 text-[13px] font-medium text-[var(--ink)] hover:bg-white">
          Write an email
        </a>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(email);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {}
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-medium hover:border-[#41475a]"
        >
          {copied ? <CheckIcon size={14} className="text-[var(--c-green)]" /> : <CopyIcon size={14} />}
          <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
        </button>
      </div>
    </div>
  );
}
