"use client";

import { useLayoutEffect, useRef, useState } from "react";

type Props = {
  platform: "stream" | "tickets";
  src: string;
  background: string;
  label: string;
};

const SHOW_MS = 2700;   // logo animation lands at ~2.1 s, pulse/wiggle ends ~3 s
const FADE_MS = 500;

// Lives as long as the JS app does: resets on reload / new tab, survives
// client-side navigation. So, like Netflix, the intro plays when the app opens,
// never while moving between pages.
const played: Record<Props["platform"], boolean> = { stream: false, tickets: false };

export function Splash({ platform, src, background, label }: Props) {
  const [phase, setPhase] = useState<"show" | "fade" | "gone">("show");
  const el = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (played[platform]) {
      // already played this session of the app: hide before paint, then unmount
      if (el.current) el.current.hidden = true;
      const t = setTimeout(() => setPhase("gone"), 0);
      return () => clearTimeout(t);
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = reduce ? 900 : SHOW_MS;
    document.documentElement.style.overflow = "hidden";
    const t1 = setTimeout(() => { played[platform] = true; setPhase("fade"); }, show);
    const t2 = setTimeout(() => {
      setPhase("gone");
      document.documentElement.style.overflow = "";
    }, show + FADE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.documentElement.style.overflow = "";
    };
  }, [platform]);

  if (phase === "gone") return null;

  return (
    <div
      ref={el}
      data-splash={platform}
      role="presentation"
      onClick={() => { played[platform] = true; setPhase("fade"); }}
      className="fixed inset-0 z-[100] flex items-center justify-center transition-opacity"
      style={{
        background,
        opacity: phase === "fade" ? 0 : 1,
        transitionDuration: `${FADE_MS}ms`,
        pointerEvents: phase === "fade" ? "none" : "auto",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- animated SVG must stay an <img> */}
      <img src={src} alt={label} className="w-[min(72vw,620px)] select-none" draggable={false} />
    </div>
  );
}
