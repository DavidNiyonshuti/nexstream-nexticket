import type { Metadata, Viewport } from "next";
import { Splash } from "@/components/Splash";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: { default: "NexStream", template: "%s · NexStream" },
  description: "Movies, series and live events. Streaming on NexStream.",
  icons: { icon: asset("/brand/nexstream-icon.svg") },
};

export const viewport: Viewport = { themeColor: "#0e0f11" };

export default function StreamLayout({ children }: LayoutProps<"/stream">) {
  return (
    <div className="min-h-dvh bg-ns-bg font-ns-body text-ns-text [color-scheme:dark]">
      <Splash platform="stream" src={asset("/brand/nexstream-logo-animated-dark.svg")} background="#0e0f11" label="NexStream" />
      {children}
    </div>
  );
}
