"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  title: string;
  href?: string;
  tone: "dark" | "light";
  children: React.ReactNode;
  className?: string;
  /** "wide" = full-bleed app (NexStream), "contained" = inside a max-w container (NexTicket) */
  inset?: "wide" | "contained";
};

/** Horizontal scroll row with snap + arrow buttons (Apple TV / Netflix style). */
export function Rail({ title, href, tone, children, className = "", inset = "wide" }: Props) {
  const px = inset === "wide" ? "px-5 md:px-12" : "px-5 md:px-8";
  const spx = inset === "wide" ? "scroll-px-5 md:scroll-px-12" : "scroll-px-5 md:scroll-px-8";
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  const btn =
    tone === "dark"
      ? "bg-ns-surface-2 text-ns-text hover:bg-ns-border"
      : "bg-nt-surface text-nt-text border border-nt-border hover:bg-nt-forest-50";

  return (
    <section className={`group/rail ${className}`}>
      <div className={`mb-4 flex items-end justify-between gap-4 ${px}`}>
        <h2 className={tone === "dark" ? "font-ns-display text-lg font-bold md:text-xl" : "font-nt-display text-xl font-semibold md:text-2xl"}>
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {href && (
            <Link
              href={href}
              className={`mr-2 text-sm font-medium ${tone === "dark" ? "text-ns-muted hover:text-ns-text" : "text-nt-success hover:text-nt-forest"}`}
            >
              See all
            </Link>
          )}
          <button aria-label="Scroll left" onClick={() => scroll(-1)} className={`hidden size-9 items-center justify-center rounded-full md:flex ${btn}`}>
            <ChevronLeft className="size-5" />
          </button>
          <button aria-label="Scroll right" onClick={() => scroll(1)} className={`hidden size-9 items-center justify-center rounded-full md:flex ${btn}`}>
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        className={`no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:gap-4 ${px} ${spx}`}
      >
        {children}
      </div>
    </section>
  );
}
