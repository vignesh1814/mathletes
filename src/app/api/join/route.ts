import { NextResponse } from "next/server";
import { validateJoin, type JoinInput } from "@/lib/forms";

export async function POST(req: Request) {
  let body: JoinInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Could not read the form. Refresh the page and try again." }, { status: 400 });
  }
  const errors = validateJoin(body);
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });
  // TODO(platform): insert into join_requests (Supabase) once the database is connected.
  return NextResponse.json(
    { error: "Sign-ups are not connected yet. Your details were not saved. Please try again once the member area opens." },
    { status: 503 },
  );
}
