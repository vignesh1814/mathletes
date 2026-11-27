"use client";

import { useEffect, useState } from "react";
import { demoBackend } from "./demo";
import type { Backend, Profile } from "./types";

export * from "./types";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let instance: Backend | null = null;

/** Supabase when its keys are configured, otherwise the in-browser demo. */
export async function backend(): Promise<Backend> {
  if (instance) return instance;
  if (URL && KEY) {
    const { supabaseBackend } = await import("./supabase");
    instance = supabaseBackend(URL, KEY);
  } else {
    instance = demoBackend;
  }
  return instance;
}

export const isDemo = !(URL && KEY);

/** Signed-in profile, kept current across sign-in, sign-out and profile edits. */
export function useMe() {
  const [state, setState] = useState<{ me: Profile | null; loading: boolean }>({ me: null, loading: true });
  useEffect(() => {
    let alive = true;
    let off = () => {};
    (async () => {
      const b = await backend();
      const load = async () => {
        const me = await b.me();
        if (alive) setState({ me, loading: false });
      };
      off = b.onAuthChange(load);
      await load();
    })();
    return () => {
      alive = false;
      off();
    };
  }, []);
  return state;
}
