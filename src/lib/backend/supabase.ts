import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ContactInput, JoinInput } from "@/lib/forms";
import { BackendError, type Backend, type Profile, type Submission, type SubmissionInput } from "./types";

/** Real backend: Supabase with row level security (see supabase/migrations). */
export function supabaseBackend(url: string, anonKey: string): Backend {
  const sb: SupabaseClient = createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } });

  const fail = (e: { message: string } | null, fallback = "Something went wrong. Try again.") => {
    if (e) throw new BackendError(e.message || fallback);
  };
  async function uid() {
    const { data } = await sb.auth.getUser();
    if (!data.user) throw new BackendError("Sign in first.");
    return data.user.id;
  }
  async function me(): Promise<Profile | null> {
    const { data } = await sb.auth.getUser();
    if (!data.user) return null;
    const { data: p } = await sb.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
    return (p as Profile) ?? null;
  }

  return {
    mode: "supabase",
    me,
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange(() => cb());
      return () => data.subscription.unsubscribe();
    },
    async signIn(email) {
      const { error } = await sb.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/app`, shouldCreateUser: true },
      });
      fail(error, "Could not send the sign-in link.");
      return { kind: "link-sent", email: email.trim() };
    },
    async signOut() {
      await sb.auth.signOut();
    },
    async updateProfile(patch) {
      const id = await uid();
      const { name, branch, year, bio, photo, links, public: pub } = patch;
      const { data, error } = await sb
        .from("profiles")
        .update(Object.fromEntries(Object.entries({ name, branch, year, bio, photo, links, public: pub }).filter(([, v]) => v !== undefined)))
        .eq("id", id)
        .select("*")
        .single();
      fail(error);
      return data as Profile;
    },

    async submitJoin(input: JoinInput) {
      const { error } = await sb.from("join_requests").insert({ ...input, email: input.email.trim(), onramp: input.onramp?.trim() || null });
      fail(error, "Could not send your request.");
    },
    async submitContact(input: ContactInput) {
      const { error } = await sb.from("messages").insert({ ...input, topic: input.topic ?? "General" });
      fail(error, "Could not send your message.");
    },

    async mySubmissions() {
      const id = await uid();
      const { data, error } = await sb.from("submissions").select("*").eq("author_id", id).order("created_at", { ascending: false });
      fail(error);
      return (data ?? []) as Submission[];
    },
    async createSubmission(input: SubmissionInput) {
      const p = await me();
      if (!p) throw new BackendError("Sign in first.");
      const { data, error } = await sb.from("submissions").insert({ ...input, author_name: p.name }).select("*").single();
      fail(error);
      return data as Submission;
    },
    async published(kind) {
      const { data, error } = await sb.from("submissions").select("*").eq("kind", kind).eq("status", "approved").order("updated_at", { ascending: false });
      fail(error);
      return (data ?? []) as Submission[];
    },
    async submission(id) {
      const { data } = await sb.from("submissions").select("*").eq("id", id).maybeSingle();
      return (data as Submission) ?? null;
    },

    async myRsvps() {
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return [];
      const { data } = await sb.from("rsvps").select("event").eq("user_id", u.user.id);
      return (data ?? []).map((r: { event: string }) => r.event);
    },
    async setRsvp(event, going) {
      const id = await uid();
      const { error } = going
        ? await sb.from("rsvps").upsert({ event, user_id: id })
        : await sb.from("rsvps").delete().eq("event", event).eq("user_id", id);
      fail(error);
    },
    async rsvpCounts() {
      const { data } = await sb.from("rsvp_counts").select("event, going");
      return Object.fromEntries((data ?? []).map((r: { event: string; going: number }) => [r.event, r.going]));
    },

    async publicProfiles() {
      const { data } = await sb.from("profiles").select("*").eq("public", true);
      return (data ?? []) as Profile[];
    },

    async joinRequests() {
      const { data, error } = await sb.from("join_requests").select("*").order("created_at", { ascending: false });
      fail(error);
      return data ?? [];
    },
    async decideJoin(id, approve) {
      const { error } = await sb.from("join_requests").update({ status: approve ? "approved" : "declined" }).eq("id", id);
      fail(error);
    },
    async messages() {
      const { data, error } = await sb.from("messages").select("*").order("created_at", { ascending: false });
      fail(error);
      return data ?? [];
    },
    async setMessageStatus(id, status) {
      const { error } = await sb.from("messages").update({ status }).eq("id", id);
      fail(error);
    },
    async reviewQueue() {
      const { data, error } = await sb.from("submissions").select("*").order("created_at", { ascending: false });
      fail(error);
      return (data ?? []) as Submission[];
    },
    async review(id, decision, note) {
      const { error } = await sb.from("submissions").update({ status: decision, review_note: note?.trim() || null }).eq("id", id);
      fail(error);
    },
    async members() {
      const { data, error } = await sb.from("profiles").select("*").order("created_at");
      fail(error);
      return (data ?? []) as Profile[];
    },
    async setRole(id, role) {
      const { error } = await sb.rpc("set_role", { target: id, new_role: role });
      fail(error);
    },
  };
}
