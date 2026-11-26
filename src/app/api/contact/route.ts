import { NextResponse } from "next/server";
import { validateContact, type ContactInput } from "@/lib/forms";

export async function POST(req: Request) {
  let body: ContactInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Could not read the form. Refresh the page and try again." }, { status: 400 });
  }
  const errors = validateContact(body);
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });
  // TODO(platform): store in contact_messages and notify core members.
  return NextResponse.json(
    { error: "Messages are not connected yet, so this one was not sent. Please reach the club in person for now." },
    { status: 503 },
  );
}
