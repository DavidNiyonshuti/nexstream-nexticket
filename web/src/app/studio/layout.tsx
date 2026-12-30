import type { Metadata } from "next";
import { Shell } from "@/components/dash/Shell";

export const metadata: Metadata = { title: { default: "Studio · NexStream", template: "%s · Studio · NexStream" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell product="studio">{children}</Shell>;
}
