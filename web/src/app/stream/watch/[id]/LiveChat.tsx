"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Pin, Send, Users } from "lucide-react";
import { compactNumber } from "@/lib/time";

type Msg = { id: number; user: string; text: string; color: string; me?: boolean };
type Floater = { id: number; emoji: string; x: number };

const COLORS = ["#ff7a3d", "#2ae196", "#7cb7ff", "#ffd166", "#ff8fab", "#b9a3ff", "#5ee0e0"];
const NAMES = ["kigali_kid", "aline.m", "jbosco", "nyiramana", "eric_r", "mutesi", "kwame", "grace.a", "davidn", "uwase_", "moses250", "keza", "the_real_tito", "amina", "rwema"];
const LINES: Record<string, string[]> = {
  music: ["this song 🔥🔥", "volume UP", "who else is watching from Musanze?", "the crowd is insane", "encore!!", "best night of the year", "drop the setlist pls", "goosebumps", "❤️❤️❤️"],
  sports: ["what a pass!", "ref??", "defence is asleep", "big play incoming", "that was a foul", "come onnnn", "MVP right there", "replay that please", "🔥🔥"],
  talks: ["great point", "can you share the slides?", "question for the panel 🙋", "this is gold", "taking notes", "agree 100%", "what tools do you use?", "👏👏"],
  comedy: ["😂😂😂", "I'm crying", "nobody is safe lol", "he went there", "stop 😭", "best set tonight"],
  culture: ["beautiful", "chills", "so talented", "👏👏👏", "love this"],
  festivals: ["vibes are unreal", "the lights!!", "wish I was there", "who's here from Rubavu?", "🔥🔥🔥", "next year I'm going"],
};

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const seed = (category: string): Msg[] =>
  (LINES[category] ?? LINES.music).slice(0, 6).map((text, i) => ({ id: i, user: NAMES[i], text, color: COLORS[i % COLORS.length] }));

export function LiveChat({ category, watching, mode }: { category: string; watching: number; mode: "live" | "preshow" }) {
  const [msgs, setMsgs] = useState<Msg[]>(() => seed(category));
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [viewers, setViewers] = useState(watching);
  const [text, setText] = useState("");
  const [atBottom, setAtBottom] = useState(true);
  const list = useRef<HTMLOListElement>(null);
  const nextId = useRef(1000);

  // incoming chatter + viewer drift (setState only inside timer callbacks)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setMsgs((m) => {
        // avoid repeating any of the last few lines
        const recent = new Set(m.slice(-4).map((x) => x.text));
        const pool = (LINES[category] ?? LINES.music).filter((l) => !recent.has(l));
        return [...m.slice(-80), {
          id: nextId.current++, user: pick(NAMES), color: pick(COLORS),
          text: pick(pool.length ? pool : LINES.music),
        }];
      });
      if (Math.random() < 0.35) react(pick(["🔥", "👏", "❤️", "😂"]));
      setViewers((v) => Math.max(1, Math.round(v * (1 + (Math.random() - 0.45) * 0.01))));
      t = setTimeout(tick, mode === "live" ? 900 + Math.random() * 1800 : 2500 + Math.random() * 3000);
    };
    t = setTimeout(tick, 1200);
    return () => clearTimeout(t);
  }, [category, mode]);

  // keep pinned to the newest message unless the user scrolled up
  useEffect(() => {
    const el = list.current;
    if (el && atBottom) el.scrollTop = el.scrollHeight;
  }, [msgs, atBottom]);

  function react(emoji: string) {
    const id = nextId.current++;
    setFloaters((f) => [...f, { id, emoji, x: 10 + Math.random() * 70 }]);
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 1800);
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m.slice(-80), { id: nextId.current++, user: "You", text: t, color: "#ffffff", me: true }]);
    setText("");
    setAtBottom(true);
  }

  return (
    <section aria-label={mode === "live" ? "Live chat" : "Pre-show chat"} className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-3xl bg-white/[0.04] ring-1 ring-white/10 backdrop-blur-2xl">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 className="font-ns-display text-sm font-bold">{mode === "live" ? "Live chat" : "Pre-show chat"}</h2>
        <span className="tabular flex items-center gap-1.5 text-xs text-ns-muted"><Users className="size-3.5" />{compactNumber(viewers)}</span>
      </header>

      <div className="flex items-start gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs">
        <Pin className="mt-0.5 size-3.5 shrink-0 text-ns-live" />
        <p><b className="text-ns-live">NexStream</b> <span className="text-white/75">Be kind. Spam and links are removed.</span></p>
      </div>

      <ol
        ref={list}
        onScroll={(e) => {
          const el = e.currentTarget;
          setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 40);
        }}
        className="no-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3 text-sm"
        aria-live="polite"
        aria-relevant="additions"
      >
        {msgs.map((m) => (
          <li key={m.id} className={m.me ? "rounded-lg bg-white/10 px-2 py-1" : ""}>
            <b style={{ color: m.color }} className="mr-1.5 font-semibold">{m.user}</b>
            <span className="text-white/85">{m.text}</span>
          </li>
        ))}
      </ol>

      {!atBottom && (
        <button
          onClick={() => setAtBottom(true)}
          className="absolute bottom-[7.5rem] left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ns-bg"
        >
          <ArrowDown className="size-3.5" /> New messages
        </button>
      )}

      {/* floating reactions */}
      <div className="pointer-events-none absolute inset-x-0 bottom-24 h-48 overflow-hidden" aria-hidden>
        {floaters.map((f) => (
          <span key={f.id} className="absolute bottom-0 animate-[floatUp_1.8s_ease-out_forwards] text-2xl" style={{ left: `${f.x}%` }}>{f.emoji}</span>
        ))}
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="mb-2 flex gap-1.5">
          {["🔥", "👏", "❤️", "😂"].map((e) => (
            <button key={e} onClick={() => react(e)} aria-label={`React ${e}`} className="flex h-9 flex-1 items-center justify-center rounded-xl bg-white/5 text-lg ring-1 ring-white/10 hover:bg-white/10 active:scale-95">
              {e}
            </button>
          ))}
        </div>
        <form onSubmit={send} className="flex items-center gap-2 rounded-2xl bg-white/5 p-1.5 pl-3.5 ring-1 ring-white/10 focus-within:ring-white/30">
          <input
            value={text} onChange={(e) => setText(e.target.value)} maxLength={200}
            placeholder="Say something" aria-label="Chat message"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
          />
          <button type="submit" aria-label="Send" disabled={!text.trim()} className="flex size-9 items-center justify-center rounded-xl bg-ns-orange-600 text-white disabled:opacity-40">
            <Send className="size-4" />
          </button>
        </form>
      </div>
      <style>{`@keyframes floatUp{0%{transform:translateY(0) scale(.8);opacity:0}15%{opacity:1}100%{transform:translateY(-180px) scale(1.2);opacity:0}}`}</style>
    </section>
  );
}
