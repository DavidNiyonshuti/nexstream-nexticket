import type { Metadata, Viewport } from "next";
import { Splash } from "@/components/Splash";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: { default: "NexTicket", template: "%s · NexTicket" },
  description: "Concerts, sports, conferences and more. Tickets on NexTicket.",
  icons: { icon: asset("/brand/nexticket-icon.svg") },
};

export const viewport: Viewport = { themeColor: "#f6faf8" };

export default function TicketsLayout({ children }: LayoutProps<"/tickets">) {
  return (
    <div className="min-h-dvh bg-nt-bg font-nt-body text-nt-text">
      <Splash platform="tickets" src={asset("/brand/nexticket-logo-animated.svg")} background="#f6faf8" label="NexTicket" />
      {children}
    </div>
  );
}
