"use client";

import { useState } from "react";
import { ProfileCard } from "@/components/cards/ProfileCard";
import { Field, inputClass } from "@/components/forms/Field";
import { college } from "@/content/site";
import { useMe, type ProfileLinks } from "@/lib/backend";
import { profileToPerson } from "@/lib/backend/adapt";
import { PageTitle, Panel, act } from "../ui";

const LINK_FIELDS: [keyof ProfileLinks, string, string][] = [
  ["linkedin", "LinkedIn", "https://www.linkedin.com/in/…"],
  ["github", "GitHub", "https://github.com/…"],
  ["central", "MATLAB Central", "https://www.mathworks.com/matlabcentral/profile/…"],
  ["site", "Website", "https://…"],
  ["instagram", "Instagram", "https://instagram.com/…"],
];
const URL_OK = (v: string) => !v || /^https:\/\/\S+$/.test(v);

export function ProfileEditor() {
  const { me } = useMe();
  if (!me) return null;
  return <Editor key={me.id} initial={me} />;
}

function Editor({ initial }: { initial: NonNullable<ReturnType<typeof useMe>["me"]> }) {
  const [p, setP] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => setP((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (p.name.trim().length < 2) errs.name = "Enter your name as you want it shown.";
    if (p.photo && !URL_OK(p.photo)) errs.photo = "Use a full https:// link to the image.";
    for (const [k] of LINK_FIELDS) if (!URL_OK(p.links[k] ?? "")) errs[k] = "Use a full https:// link.";
    if ((p.bio ?? "").length > 600) errs.bio = "Keep it under 600 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    await act(
      (b) =>
        b.updateProfile({
          name: p.name.trim(),
          branch: p.branch,
          year: p.year,
          bio: p.bio?.trim() || null,
          photo: p.photo?.trim() || null,
          links: Object.fromEntries(Object.entries(p.links).filter(([, v]) => v)),
          public: p.public,
        }),
      "Profile saved",
    );
    setSaving(false);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle title="Profile" lede="This is what the team page shows once you turn on public visibility." />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <form onSubmit={save} noValidate className="grid gap-4">
          <Panel title="About you">
            <div className="grid gap-5 p-4 sm:grid-cols-2">
              <Field id="p-name" label="Name" error={errors.name}>
                <input id="p-name" className={inputClass} value={p.name} onChange={(e) => set("name", e.currentTarget.value)} aria-invalid={!!errors.name} />
              </Field>
              <Field id="p-email" label="Email" hint="Used to sign in. Never shown publicly.">
                <input id="p-email" className={`${inputClass} opacity-70`} value={p.email} readOnly />
              </Field>
              <Field id="p-branch" label="Branch">
                <select id="p-branch" className={inputClass} value={p.branch} onChange={(e) => set("branch", e.currentTarget.value)}>
                  <option value="">Choose your branch</option>
                  {college.branches.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </Field>
              <Field id="p-year" label="Year">
                <select id="p-year" className={inputClass} value={p.year ?? ""} onChange={(e) => set("year", e.currentTarget.value ? Number(e.currentTarget.value) : null)}>
                  <option value="">Choose your year</option>
                  {[1, 2, 3, 4].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field id="p-bio" label="Short bio" hint={`${(p.bio ?? "").length} / 600. What you work on, in a sentence or two.`} error={errors.bio}>
                  <textarea id="p-bio" rows={3} className={inputClass} value={p.bio ?? ""} onChange={(e) => set("bio", e.currentTarget.value)} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field id="p-photo" label="Photo link" hint="Optional. A square or portrait image you are happy to show publicly." error={errors.photo}>
                  <input id="p-photo" type="url" inputMode="url" className={inputClass} value={p.photo ?? ""} onChange={(e) => set("photo", e.currentTarget.value)} placeholder="https://" />
                </Field>
              </div>
            </div>
          </Panel>

          <Panel title="Links">
            <div className="grid gap-5 p-4 sm:grid-cols-2">
              {LINK_FIELDS.map(([k, label, ph]) => (
                <Field key={k} id={`p-${k}`} label={label} error={errors[k]}>
                  <input
                    id={`p-${k}`}
                    type="url"
                    inputMode="url"
                    className={inputClass}
                    value={p.links[k] ?? ""}
                    placeholder={ph}
                    onChange={(e) => set("links", { ...p.links, [k]: e.currentTarget.value })}
                    aria-invalid={!!errors[k]}
                  />
                </Field>
              ))}
            </div>
          </Panel>

          <Panel>
            <label className="flex cursor-pointer items-start gap-3 p-4">
              <input type="checkbox" checked={p.public} onChange={(e) => set("public", e.currentTarget.checked)} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
              <span>
                <span className="block text-[14px] font-medium">Show me on the public team page</span>
                <span className="mt-0.5 block text-[13px] leading-[1.5] text-[var(--muted)]">
                  Your name, role, branch, year, bio, photo and links become visible to anyone. Turn it off any time.
                </span>
              </span>
            </label>
          </Panel>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[var(--fg)] px-4 py-[11px] text-[14px] font-medium text-[var(--ink)] transition-[background-color,transform] hover:bg-white active:scale-[.98] disabled:opacity-70"
            >
              {saving ? "Saving" : "Save profile"}
            </button>
          </div>
        </form>

        <div className="xl:sticky xl:top-[82px]">
          <p className="mb-2 text-[12.5px] font-medium text-[var(--muted)]">Preview</p>
          <ul className="max-w-[280px]">
            <ProfileCard p={profileToPerson(p)} />
          </ul>
        </div>
      </div>
    </div>
  );
}
