"use client";

import { useState } from "react";
import { PillNav } from "@/components/ui/PillNav";
import { Tag } from "@/components/ui/Tag";
import { inputClass } from "@/components/forms/Field";
import { Markdown } from "@/lib/markdown";
import type { Role } from "@/lib/backend";
import { Blank, Loading, PageTitle, Panel, StatusTag, act, fmtDate, primarySmall, smallBtn, useData } from "../ui";

export function JoinRequests() {
  const { data, loading, reload } = useData((b) => b.joinRequests());
  const [tab, setTab] = useState("pending");
  const rows = (data ?? []).filter((r) => (tab === "pending" ? r.status === "pending" : r.status !== "pending"));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle
        title="Join requests"
        lede="Approve people after they come to a session. Approving lets them sign in with that email."
        actions={<PillNav label="Show" items={[{ key: "pending", label: "Waiting" }, { key: "done", label: "Decided" }]} active={tab} onSelect={setTab} />}
      />
      <Panel>
        {loading ? (
          <Loading />
        ) : rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[13.5px]">
              <thead className="text-[12px] text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="px-4 py-2.5 font-medium">Name</th>
                  <th className="px-4 py-2.5 font-medium">Branch</th>
                  <th className="px-4 py-2.5 font-medium">Year</th>
                  <th className="px-4 py-2.5 font-medium">Onramp</th>
                  <th className="px-4 py-2.5 font-medium">Sent</th>
                  <th className="px-4 py-2.5 text-right font-medium">{tab === "pending" ? "Decision" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--surface-2)]/50">
                    <td className="px-4 py-3">
                      <span className="block font-medium">{r.name}</span>
                      <a href={`mailto:${r.email}`} className="text-[12.5px] text-[var(--muted)] hover:text-[var(--accent)]">
                        {r.email}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-[var(--fg-2)]">{r.branch}</td>
                    <td className="px-4 py-3 tabular-nums">{r.year}</td>
                    <td className="px-4 py-3">
                      {r.onramp ? (
                        <a href={r.onramp} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline">
                          Certificate
                        </a>
                      ) : (
                        <span className="text-[var(--muted)]">Not yet</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-[var(--muted)]">{fmtDate(r.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {r.status === "pending" ? (
                          <>
                            <button className={smallBtn} onClick={() => act((b) => b.decideJoin(r.id, false), `Declined ${r.name}`, reload)}>
                              Decline
                            </button>
                            <button className={primarySmall} onClick={() => act((b) => b.decideJoin(r.id, true), `Approved ${r.name}. They can sign in now.`, reload)}>
                              Approve
                            </button>
                          </>
                        ) : (
                          <StatusTag s={r.status} />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Blank>{tab === "pending" ? "No one is waiting. New requests from the join form land here." : "Nothing decided yet."}</Blank>
        )}
      </Panel>
    </div>
  );
}

export function ReviewQueue() {
  const { data, loading, reload } = useData((b) => b.reviewQueue());
  const [tab, setTab] = useState("pending");
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const rows = (data ?? []).filter((s) => (tab === "pending" ? s.status === "pending" : s.status !== "pending"));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle
        title="Review queue"
        lede="Approved projects and articles go live on the site straight away."
        actions={<PillNav label="Show" items={[{ key: "pending", label: "To review" }, { key: "done", label: "Reviewed" }]} active={tab} onSelect={setTab} />}
      />
      {loading ? (
        <Loading />
      ) : rows.length ? (
        <ul className="grid gap-3">
          {rows.map((s) => (
            <li key={s.id}>
              <Panel>
                <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-[12.5px] capitalize text-[var(--muted)]">
                      {s.kind} · {s.author_name} · {fmtDate(s.created_at)}
                    </p>
                    <h2 className="mt-1 text-[17px] font-semibold tracking-[-0.01em]">{s.title}</h2>
                    <p className="mt-1 max-w-[70ch] text-[14px] leading-[1.55] text-[var(--fg-2)]">{s.summary}</p>
                    {s.toolboxes.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {s.toolboxes.map((t) => (
                          <Tag key={t}>{t}</Tag>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusTag s={s.status} />
                    <button className={smallBtn} aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? null : s.id)}>
                      {open === s.id ? "Close" : "Read"}
                    </button>
                  </div>
                </div>
                {open === s.id && (
                  <div className="border-t border-[var(--border)] p-4">
                    <div className="max-w-[70ch]">
                      <Markdown source={s.body} />
                    </div>
                    {s.repo && (
                      <a href={s.repo} target="_blank" rel="noreferrer" className="mt-4 inline-block text-[14px] text-[var(--accent)] hover:underline">
                        Code link
                      </a>
                    )}
                    <div className="mt-5 grid gap-2 border-t border-[var(--border)] pt-4">
                      <label htmlFor={`note-${s.id}`} className="text-[13px] font-medium">
                        Note to the author <span className="font-normal text-[var(--muted)]">(needed when asking for changes)</span>
                      </label>
                      <textarea id={`note-${s.id}`} rows={2} className={inputClass} value={note} onChange={(e) => setNote(e.currentTarget.value)} />
                      <div className="flex justify-end gap-2">
                        <button
                          className={smallBtn}
                          onClick={() => {
                            act((b) => b.review(s.id, "changes", note), "Sent back with your note", async () => {
                              setNote("");
                              setOpen(null);
                              await reload();
                            });
                          }}
                          disabled={!note.trim()}
                        >
                          Ask for changes
                        </button>
                        <button
                          className={primarySmall}
                          onClick={() =>
                            act((b) => b.review(s.id, "approved", note), "Approved and published", async () => {
                              setNote("");
                              setOpen(null);
                              await reload();
                            })
                          }
                        >
                          Approve and publish
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </Panel>
            </li>
          ))}
        </ul>
      ) : (
        <Panel>
          <Blank>{tab === "pending" ? "Nothing to review. Member submissions land here." : "Nothing reviewed yet."}</Blank>
        </Panel>
      )}
    </div>
  );
}

export function Inbox() {
  const { data, loading, reload } = useData((b) => b.messages());
  const [tab, setTab] = useState("new");
  const rows = (data ?? []).filter((m) => (tab === "new" ? m.status === "new" : tab === "replied" ? m.status === "replied" : m.status === "archived"));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle
        title="Inbox"
        lede="Messages from the contact form. Reply from your own email, then mark it replied."
        actions={<PillNav label="Show" items={[{ key: "new", label: "New" }, { key: "replied", label: "Replied" }, { key: "archived", label: "Archived" }]} active={tab} onSelect={setTab} />}
      />
      <Panel>
        {loading ? (
          <Loading />
        ) : rows.length ? (
          <ul className="divide-y divide-[var(--border)]">
            {rows.map((m) => (
              <li key={m.id} className="grid gap-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[14px]">
                    <span className="font-semibold">{m.name}</span> <span className="text-[var(--muted)]">{m.email}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <Tag>{m.topic}</Tag>
                    <span className="font-mono text-[12px] text-[var(--muted)]">{fmtDate(m.created_at)}</span>
                  </div>
                </div>
                <p className="max-w-[75ch] whitespace-pre-line text-[14.5px] leading-[1.6] text-[var(--fg-2)]">{m.message}</p>
                <div className="flex flex-wrap gap-2">
                  <a className={primarySmall} href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`} onClick={() => act((b) => b.setMessageStatus(m.id, "replied"), "Marked as replied", reload)}>
                    Reply by email
                  </a>
                  {m.status !== "archived" && (
                    <button className={smallBtn} onClick={() => act((b) => b.setMessageStatus(m.id, "archived"), "Archived", reload)}>
                      Archive
                    </button>
                  )}
                  {m.status !== "new" && (
                    <button className={smallBtn} onClick={() => act((b) => b.setMessageStatus(m.id, "new"), "Moved back to new", reload)}>
                      Mark as new
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Blank>{tab === "new" ? "Inbox zero. Messages from the contact page land here." : "Nothing here."}</Blank>
        )}
      </Panel>
    </div>
  );
}

const ROLES: Role[] = ["member", "core", "alumni", "admin"];

export function Members() {
  const { data, loading, reload } = useData((b) => b.members());
  const [q, setQ] = useState("");
  const rows = (data ?? []).filter((p) => !q || `${p.name} ${p.email} ${p.branch}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle
        title="Members and roles"
        lede="Core members can review; admins can also change roles. Alumni keep their profile."
        actions={<input aria-label="Search members" placeholder="Search name, email, branch" className={`${inputClass} w-64 !py-2 text-[13.5px]`} value={q} onChange={(e) => setQ(e.currentTarget.value)} />}
      />
      <Panel>
        {loading ? (
          <Loading />
        ) : rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13.5px]">
              <thead className="text-[12px] text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="px-4 py-2.5 font-medium">Member</th>
                  <th className="px-4 py-2.5 font-medium">Branch</th>
                  <th className="px-4 py-2.5 font-medium">Public</th>
                  <th className="px-4 py-2.5 font-medium">Joined</th>
                  <th className="px-4 py-2.5 text-right font-medium">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <span className="block font-medium">{p.name || "No name yet"}</span>
                      <span className="text-[12.5px] text-[var(--muted)]">{p.email}</span>
                    </td>
                    <td className="px-4 py-3 text-[var(--fg-2)]">
                      {p.branch || "—"}
                      {p.year ? `, year ${p.year}` : ""}
                    </td>
                    <td className="px-4 py-3 text-[var(--fg-2)]">{p.public ? "Yes" : "No"}</td>
                    <td className="px-4 py-3 font-mono text-[12px] text-[var(--muted)]">{fmtDate(p.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <select
                        aria-label={`Role for ${p.name || p.email}`}
                        className={`${inputClass} !w-auto !py-1.5 text-[13px]`}
                        value={p.role}
                        onChange={(e) => {
                          const role = e.currentTarget.value as Role;
                          act((b) => b.setRole(p.id, role), `${p.name || p.email} is now ${role}`, reload);
                        }}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Blank>No members match that search.</Blank>
        )}
      </Panel>
    </div>
  );
}
