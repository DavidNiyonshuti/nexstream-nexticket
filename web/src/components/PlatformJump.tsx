import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { asset } from "@/lib/asset";

/** The pill that jumps between NexStream and NexTicket. */
export function PlatformJump({ to, href, label, className = "", compact = false }: {
  to: "stream" | "tickets";
  href?: string;
  label?: string;
  className?: string;
  /** icon-only below the sm breakpoint (navs on phones) */
  compact?: boolean;
}) {
  const isTickets = to === "tickets";
  return (
    <Link
      href={href ?? (isTickets ? "/tickets" : "/stream")}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full py-2 ${compact ? "px-2.5 sm:px-3.5" : "px-3.5"} text-sm font-semibold transition-colors ${
        isTickets
          ? "bg-nt-mint text-nt-forest hover:bg-[#59e8ad]"
          : "bg-ns-bg text-ns-text ring-1 ring-ns-border hover:bg-ns-surface-2"
      } ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG */}
      <img
        src={asset(isTickets ? "/brand/nexticket-mark-forest.svg" : "/brand/nexstream-mark-white.svg")}
        alt=""
        className="size-[18px]"
      />
      <span className={compact ? "sr-only sm:not-sr-only" : ""}>{label ?? (isTickets ? "NexTicket" : "NexStream")}</span>
      <ArrowUpRight className={`size-4 opacity-70 ${compact ? "hidden sm:block" : ""}`} />
    </Link>
  );
}
