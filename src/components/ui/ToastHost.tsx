"use client";

import { useEffect, useState } from "react";
import { Toast } from "./Toast";
import { clearToast, subscribeToast } from "./toast-store";

export function ToastHost() {
  const [t, setT] = useState<{ id: number; message: string; tone: "info" | "error" | "success" } | null>(null);
  useEffect(() => subscribeToast(setT), []);
  return <Toast key={t?.id} message={t?.message ?? null} tone={t?.tone} onDone={() => t && clearToast(t.id)} />;
}
