import type { Metadata } from "next";
import { MemberDetail } from "@/components/community/MemberDetail";

export const metadata: Metadata = { title: "Member project · Mathletes" };

export default function Page() {
  return <MemberDetail kind="project" />;
}
