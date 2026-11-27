import { validateContact, validateJoin, type ContactInput, type JoinInput } from "@/lib/forms";
import {
  BackendError,
  type Backend,
  type JoinRequest,
  type Message,
  type Profile,
  type Role,
  type SignInResult,
  type Submission,
  type SubmissionInput,
} from "./types";

/**
 * Demo backend: the whole member platform running in this browser's
 * localStorage, so the preview works without a database. Nothing leaves the
 * device. Swapped for the Supabase backend once the project keys are set.
 */

const KEY = "mathletes:demo:v1";

type DB = {
  profiles: Profile[];
  session: string | null;
  join: JoinRequest[];
  messages: Message[];
  submissions: Submission[];
  rsvps: { event: string; user: string }[];
};

const now = () => new Date().toISOString();
const id = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2));
const daysAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString();

function profile(p: Partial<Profile> & Pick<Profile, "email" | "name" | "role">): Profile {
  return { id: id(), branch: "", year: null, position: null, team: null, bio: null, photo: null, links: {}, public: false, created_at: daysAgo(30), ...p };
}

function seed(): DB {
  const lead = profile({ email: "ambassador@demo.mathletes", name: "Sample Lead", role: "admin", branch: "ECE", year: 3, position: "MATLAB Student Ambassador", team: "Leads", public: false });
  const core = profile({ email: "core@demo.mathletes", name: "Sample Member A", role: "core", branch: "CSE (AI and ML)", year: 3, position: "Technical lead", team: "Technical" });
  const member = profile({ email: "member@demo.mathletes", name: "Sample Member F", role: "member", branch: "CSE (Data Science)", year: 1 });
  return {
    profiles: [lead, core, member],
    session: null,
    join: [
      { id: id(), name: "Sample Applicant", email: "applicant@demo.mathletes", branch: "Electrical and Electronics Engineering", year: "2", consent: true, onramp: "https://matlabacademy.mathworks.com/progress/share/certificate.html?id=sample", status: "pending", created_at: daysAgo(1) },
      { id: id(), name: "Sample Applicant B", email: "applicant.b@demo.mathletes", branch: "Mechanical Engineering", year: "1", consent: true, status: "pending", created_at: daysAgo(3) },
    ],
    messages: [
      { id: id(), name: "Sample Visitor", email: "visitor@demo.mathletes", topic: "Sessions and workshops", message: "Could the club run a Simulink session for second-year EEE students next month?", status: "new", created_at: daysAgo(2) },
    ],
    submissions: [
      {
        id: id(),
        kind: "project",
        title: "Sample: Solar panel tilt optimiser",
        summary: "Finds the monthly tilt angle that maximises output for Hyderabad using public irradiance data.",
        body: "Irradiance data from a public dataset, a simple geometric model in MATLAB, and fminbnd per month.\n\nThe optimised schedule beats a fixed latitude tilt by a few percent over a year.",
        toolboxes: ["Optimization Toolbox"],
        repo: null,
        author_id: member.id,
        author_name: member.name,
        status: "pending",
        review_note: null,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
    ],
    rsvps: [],
  };
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {}
  const db = seed();
  save(db);
  return db;
}

function save(db: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {}
  listeners.forEach((l) => l());
}

const listeners = new Set<() => void>();
const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms)); // feels like a network call

function current(db: DB) {
  return db.profiles.find((p) => p.id === db.session) ?? null;
}
function need(db: DB, roles?: Role[]) {
  const me = current(db);
  if (!me) throw new BackendError("Sign in first.");
  if (roles && !roles.includes(me.role)) throw new BackendError("You do not have access to that.");
  return me;
}
const REVIEWERS: Role[] = ["core", "admin"];

export const demoBackend: Backend & { resetDemo(): void; signInAs(role: Role): Promise<void> } = {
  mode: "demo",

  async me() {
    return current(load());
  },
  onAuthChange(cb) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => e.key === KEY && cb();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  },
  async signIn(email: string): Promise<SignInResult> {
    await wait();
    const db = load();
    const e = email.trim().toLowerCase();
    let p = db.profiles.find((x) => x.email === e);
    if (!p) {
      const approved = db.join.find((j) => j.email.toLowerCase() === e && j.status === "approved");
      p = profile({ email: e, name: approved?.name ?? e.split("@")[0], role: "member", branch: approved?.branch ?? "", year: approved ? Number(approved.year) : null, created_at: now() });
      db.profiles.push(p);
    }
    db.session = p.id;
    save(db);
    return { kind: "signed-in" };
  },
  async signInAs(role: Role) {
    const db = load();
    const p = db.profiles.find((x) => x.role === role) ?? db.profiles[0];
    db.session = p.id;
    save(db);
  },
  async signOut() {
    const db = load();
    db.session = null;
    save(db);
  },
  async updateProfile(patch) {
    await wait();
    const db = load();
    const me = need(db);
    Object.assign(me, patch);
    save(db);
    return me;
  },

  async submitJoin(input: JoinInput) {
    await wait(400);
    const errors = validateJoin(input);
    if (Object.keys(errors).length) throw new BackendError(Object.values(errors)[0]);
    const db = load();
    if (db.join.some((j) => j.email.toLowerCase() === input.email.trim().toLowerCase() && j.status === "pending"))
      throw new BackendError("There is already a request for this email. A core member will get to it soon.");
    db.join.unshift({ ...input, email: input.email.trim(), id: id(), status: "pending", created_at: now() });
    save(db);
  },
  async submitContact(input: ContactInput) {
    await wait(400);
    const errors = validateContact(input);
    if (Object.keys(errors).length) throw new BackendError(Object.values(errors)[0]);
    const db = load();
    db.messages.unshift({ ...input, topic: input.topic ?? "General", id: id(), status: "new", created_at: now() });
    save(db);
  },

  async mySubmissions() {
    const db = load();
    const me = need(db);
    return db.submissions.filter((s) => s.author_id === me.id);
  },
  async createSubmission(input: SubmissionInput) {
    await wait(350);
    const db = load();
    const me = need(db);
    if (input.title.trim().length < 4) throw new BackendError("Give it a title of at least four characters.");
    if (input.summary.trim().length < 20) throw new BackendError("Write a one or two sentence summary (20 characters or more).");
    const s: Submission = { ...input, id: id(), author_id: me.id, author_name: me.name, status: "pending", review_note: null, created_at: now(), updated_at: now() };
    db.submissions.unshift(s);
    save(db);
    return s;
  },
  async published(kind) {
    return load().submissions.filter((s) => s.kind === kind && s.status === "approved");
  },
  async submission(sid) {
    const db = load();
    const s = db.submissions.find((x) => x.id === sid) ?? null;
    if (!s) return null;
    const me = current(db);
    if (s.status === "approved" || s.author_id === me?.id || (me && REVIEWERS.includes(me.role))) return s;
    return null;
  },

  async myRsvps() {
    const db = load();
    const me = current(db);
    return me ? db.rsvps.filter((r) => r.user === me.id).map((r) => r.event) : [];
  },
  async setRsvp(event, going) {
    await wait(150);
    const db = load();
    const me = need(db);
    db.rsvps = db.rsvps.filter((r) => !(r.user === me.id && r.event === event));
    if (going) db.rsvps.push({ event, user: me.id });
    save(db);
  },
  async rsvpCounts() {
    const out: Record<string, number> = {};
    for (const r of load().rsvps) out[r.event] = (out[r.event] ?? 0) + 1;
    return out;
  },

  async publicProfiles() {
    return load().profiles.filter((p) => p.public);
  },

  async joinRequests() {
    const db = load();
    need(db, REVIEWERS);
    return db.join;
  },
  async decideJoin(jid, approve) {
    await wait();
    const db = load();
    need(db, REVIEWERS);
    const j = db.join.find((x) => x.id === jid);
    if (!j) throw new BackendError("That request no longer exists.");
    j.status = approve ? "approved" : "declined";
    if (approve && !db.profiles.some((p) => p.email === j.email.toLowerCase()))
      db.profiles.push(profile({ email: j.email.toLowerCase(), name: j.name, role: "member", branch: j.branch, year: Number(j.year), created_at: now() }));
    save(db);
  },
  async messages() {
    const db = load();
    need(db, REVIEWERS);
    return db.messages;
  },
  async setMessageStatus(mid, status) {
    const db = load();
    need(db, REVIEWERS);
    const m = db.messages.find((x) => x.id === mid);
    if (m) m.status = status;
    save(db);
  },
  async reviewQueue() {
    const db = load();
    need(db, REVIEWERS);
    return db.submissions;
  },
  async review(sid, decision, note) {
    await wait();
    const db = load();
    need(db, REVIEWERS);
    const s = db.submissions.find((x) => x.id === sid);
    if (!s) throw new BackendError("That submission no longer exists.");
    s.status = decision;
    s.review_note = note?.trim() || null;
    s.updated_at = now();
    save(db);
  },
  async members() {
    const db = load();
    need(db, ["admin"]);
    return db.profiles;
  },
  async setRole(pid, role) {
    await wait();
    const db = load();
    const me = need(db, ["admin"]);
    if (pid === me.id && role !== "admin") throw new BackendError("You cannot remove your own admin role. Ask another admin.");
    const p = db.profiles.find((x) => x.id === pid);
    if (p) p.role = role;
    save(db);
  },

  resetDemo() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    save(load());
  },
};
