export type JoinInput = { name: string; email: string; branch: string; year: string; consent: boolean; onramp?: string };
export const CONTACT_TOPICS = ["General", "Sessions and workshops", "Collaboration", "Joining"] as const;
export type ContactInput = { name: string; email: string; message: string; topic?: string };
export type FieldErrors = Partial<Record<string, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// TODO(owner): set to the college email domain to restrict sign-ups, e.g. "example.ac.in"
export const COLLEGE_EMAIL_DOMAIN: string | null = null;

export function validateJoin(v: JoinInput): FieldErrors {
  const e: FieldErrors = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!EMAIL.test(v.email.trim())) e.email = "Enter a valid email address.";
  else if (COLLEGE_EMAIL_DOMAIN && !v.email.trim().toLowerCase().endsWith(`@${COLLEGE_EMAIL_DOMAIN}`))
    e.email = `Use your college email (@${COLLEGE_EMAIL_DOMAIN}).`;
  if (!v.branch) e.branch = "Choose your branch.";
  if (!["1", "2", "3", "4"].includes(v.year)) e.year = "Choose your year.";
  if (v.onramp && !/^https?:\/\//.test(v.onramp.trim())) e.onramp = "Paste the full certificate link, starting with https://";
  if (!v.consent) e.consent = "We need your consent to store these details.";
  return e;
}

export function validateContact(v: ContactInput): FieldErrors {
  const e: FieldErrors = {};
  if (v.name.trim().length < 2) e.name = "Enter your name.";
  if (!EMAIL.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (v.message.trim().length < 10) e.message = "Write at least a sentence so we can help.";
  if (v.message.length > 2000) e.message = "Keep it under 2,000 characters.";
  if (v.topic && !(CONTACT_TOPICS as readonly string[]).includes(v.topic)) e.topic = "Pick one of the topics.";
  return e;
}
