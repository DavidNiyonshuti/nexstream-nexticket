import type { Metadata } from "next";
import { Shell } from "@/components/dash/Shell";

export const metadata: Metadata = { title: { default: "Admin · Nexventures", template: "%s · Admin · Nexventures" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell product="admin">{children}</Shell>;
}
