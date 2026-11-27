import { Fragment } from "react";

/**
 * Small Markdown subset for member submissions, rendered to React elements so
 * nothing a member types can become HTML: paragraphs, ## and ### headings,
 * - lists, ``` code blocks, **bold**, *italic*, `code` and https links.
 */
export function Markdown({ source }: { source: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const code: string[] = [];
      const lang = line.slice(3).trim();
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push(
        <figure key={key++} className="overflow-hidden rounded-[10px] border border-[var(--border)] bg-[#0d0f15]">
          {lang && <figcaption className="border-b border-[var(--border)] px-3 py-1.5 font-mono text-[12px] text-[var(--muted)]">{lang}</figcaption>}
          <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-[1.6] text-[var(--fg-2)]">
            <code>{code.join("\n")}</code>
          </pre>
        </figure>,
      );
      continue;
    }
    if (/^#{2,3}\s/.test(line)) {
      const level = line.startsWith("###") ? 3 : 2;
      const text = line.replace(/^#{2,3}\s+/, "");
      blocks.push(
        level === 2 ? (
          <h2 key={key++} className="mt-4 text-[22px] font-semibold tracking-[-0.02em]">{inline(text)}</h2>
        ) : (
          <h3 key={key++} className="mt-2 text-[18px] font-semibold tracking-[-0.01em]">{inline(text)}</h3>
        ),
      );
      i++;
      continue;
    }
    if (/^\s*[-*]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      blocks.push(
        <ul key={key++} className="list-disc space-y-1 pl-5 marker:text-[var(--muted)]">
          {items.map((t, j) => (
            <li key={j}>{inline(t)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(```|#{2,3}\s|\s*[-*]\s)/.test(lines[i])) para.push(lines[i++]);
    blocks.push(<p key={key++}>{inline(para.join(" "))}</p>);
  }
  return <div className="grid gap-4 text-[16px] leading-[1.7] text-[var(--fg-2)]">{blocks}</div>;
}

function inline(text: string): React.ReactNode {
  const out: React.ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https:\/\/[^)\s]+\))/g;
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("`")) out.push(<code key={k++} className="rounded bg-[var(--surface-2)] px-1 py-0.5 font-mono text-[0.88em] text-[var(--fg)]">{t.slice(1, -1)}</code>);
    else if (t.startsWith("**")) out.push(<strong key={k++} className="font-semibold text-[var(--fg)]">{t.slice(2, -2)}</strong>);
    else if (t.startsWith("*")) out.push(<em key={k++}>{t.slice(1, -1)}</em>);
    else {
      const [, label, href] = t.match(/\[([^\]]+)\]\((\S+)\)/)!;
      out.push(
        <a key={k++} href={href} target="_blank" rel="noreferrer nofollow" className="text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2">
          {label}
        </a>,
      );
    }
    last = m.index! + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}
