import type { ContactInput, JoinInput } from "@/lib/forms";

export type Role = "member" | "core" | "alumni" | "admin";

export type ProfileLinks = { linkedin?: string; github?: string; central?: string; site?: string; instagram?: string };

export type Profile = {
  id: string;
  email: string;
  name: string;
  branch: string;
  year: number | null;
  role: Role;
  position: string | null;
  team: string | null;
  bio: string | null;
  photo: string | null;
  links: ProfileLinks;
  /** consent to appear on the public team page */
  public: boolean;
  created_at: string;
};

export type JoinRequest = JoinInput & {
  id: string;
  status: "pending" | "approved" | "declined";
  created_at: string;
};

export type Message = Required<ContactInput> & {
  id: string;
  status: "new" | "replied" | "archived";
  created_at: string;
};

export type SubmissionKind = "project" | "article";
export type SubmissionStatus = "pending" | "approved" | "changes";

export type Submission = {
  id: string;
  kind: SubmissionKind;
  title: string;
  summary: string;
  body: string;
  toolboxes: string[];
  repo: string | null;
  author_id: string;
  author_name: string;
  status: SubmissionStatus;
  review_note: string | null;
  created_at: string;
  updated_at: string;
};

export type SubmissionInput = Pick<Submission, "kind" | "title" | "summary" | "body" | "toolboxes" | "repo">;

export type SignInResult = { kind: "signed-in" } | { kind: "link-sent"; email: string };

export interface Backend {
  /** "demo" keeps everything in this browser; "supabase" is the real database */
  readonly mode: "demo" | "supabase";

  me(): Promise<Profile | null>;
  onAuthChange(cb: () => void): () => void;
  signIn(email: string): Promise<SignInResult>;
  signOut(): Promise<void>;
  updateProfile(patch: Partial<Omit<Profile, "id" | "email" | "role" | "created_at">>): Promise<Profile>;

  submitJoin(input: JoinInput): Promise<void>;
  submitContact(input: ContactInput): Promise<void>;

  mySubmissions(): Promise<Submission[]>;
  createSubmission(input: SubmissionInput): Promise<Submission>;
  published(kind: SubmissionKind): Promise<Submission[]>;
  submission(id: string): Promise<Submission | null>;

  myRsvps(): Promise<string[]>;
  setRsvp(eventSlug: string, going: boolean): Promise<void>;
  rsvpCounts(): Promise<Record<string, number>>;

  publicProfiles(): Promise<Profile[]>;

  // core + admin
  joinRequests(): Promise<JoinRequest[]>;
  decideJoin(id: string, approve: boolean): Promise<void>;
  messages(): Promise<Message[]>;
  setMessageStatus(id: string, status: Message["status"]): Promise<void>;
  reviewQueue(): Promise<Submission[]>;
  review(id: string, decision: "approved" | "changes", note?: string): Promise<void>;
  // admin
  members(): Promise<Profile[]>;
  setRole(id: string, role: Role): Promise<void>;
}

export class BackendError extends Error {}

export const canReview = (p: Profile | null) => !!p && (p.role === "core" || p.role === "admin");
export const isAdmin = (p: Profile | null) => p?.role === "admin";
