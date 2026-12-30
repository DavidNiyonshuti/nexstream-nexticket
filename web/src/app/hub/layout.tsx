import type { Metadata } from "next";
import { Shell } from "@/components/dash/Shell";

export const metadata: Metadata = { title: { default: "Organizer · NexTicket", template: "%s · Organizer · NexTicket" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell product="hub">{children}</Shell>;
}
