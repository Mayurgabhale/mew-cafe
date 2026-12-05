"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { Ivy } from "@/components/decor/Decor";
import { cn } from "@/lib/utils";

type NoteTone = "yellow" | "pink" | "blue" | "kraft" | "mint";
interface Note { id: string; text: string; tone: NoteTone; x: number; y: number; r: number; mine?: boolean }

const toneBg: Record<NoteTone, string> = {
  yellow: "#FBE68A",
  pink: "#F8C9D4",
  blue: "#BFD8F2",
  kraft: "#D9B98C",
  mint: "#CFE6C8",
};

/**
 * Starter notes are written by the café team (signed as such) — prompts and
 * house tips, not invented customer reviews. ✏️ EDITABLE PLACEHOLDER
 */
const starter: Note[] = [
  { id: "s1", text: "Welcome to MEW! Leave a little note ♡ — the MEW team", tone: "yellow", x: 8, y: 10, r: -4 },
  { id: "s2", text: "Today I'm grateful for…", tone: "pink", x: 38, y: 6, r: 3 },
  { id: "s3", text: "Team tip: the window seat gets the best 4 pm light ☀", tone: "kraft", x: 66, y: 14, r: -2 },
  { id: "s4", text: "Something that made you smile this week?", tone: "blue", x: 18, y: 48, r: 5 },
  { id: "s5", text: "Team tip: try the injeolmi latte iced 🧋", tone: "mint", x: 50, y: 44, r: -5 },
  { id: "s6", text: "Your favourite song for a slow afternoon?", tone: "yellow", x: 74, y: 52, r: 2 },
];

const KEY = "mew-memo-notes";

/** "Memo wall" — like the sticky-note pillar every neighbourhood café ends up with. */
export function MemoWall() {
  const board = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [mine, setMine] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [tone, setTone] = useState<NoteTone>("yellow");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setMine(JSON.parse(raw));
    } catch { /* storage unavailable */ }
  }, []);

  const persist = (notes: Note[]) => {
    setMine(notes);
    try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch { /* ignore */ }
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (t.length < 2) { setError("Write a few words first."); return; }
    if (t.length > 90) { setError("Keep it short — 90 characters max."); return; }
    const note: Note = {
      id: `${Date.now()}`,
      text: t,
      tone,
      x: 10 + Math.random() * 64,
      y: 18 + Math.random() * 48,
      r: Math.round((Math.random() - 0.5) * 12),
      mine: true,
    };
    persist([...mine, note].slice(-12));
    setText("");
    setError("");
  };

  const remove = (id: string) => persist(mine.filter((n) => n.id !== id));
  const notes = [...starter, ...mine];

  return (
    <section id="memo" className="relative scroll-mt-16 overflow-hidden surface-plaster py-20 sm:py-28 md:py-40" aria-labelledby="memo-title">
      <Ivy className="absolute -top-2 left-0 w-[46%] max-w-[560px]" />
      <Ivy className="absolute -top-2 right-0 w-[40%] max-w-[480px]" flip />

      <div className="container relative">
        <SectionHeading
          index="06"
          eyebrow="Memo wall"
          title="Leave a little note."
          korean="메모 한 장"
          intro="Every good neighbourhood café ends up with a wall of notes. Pin one — drag any note to rearrange the wall."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {/* the board */}
          <div
            ref={board}
            className="relative h-[520px] overflow-hidden rounded-[2px] surface-wood shadow-lift lg:col-span-8 lg:h-[600px]"
            aria-label="Memo wall notes"
            role="list"
          >
            <div className="pointer-events-none absolute inset-3 rounded-[2px] border border-black/10" />
            <AnimatePresence>
              {notes.map((n, i) => (
                <motion.div
                  key={n.id}
                  role="listitem"
                  drag={!reduce}
                  dragConstraints={board}
                  dragElastic={0.08}
                  dragMomentum={false}
                  whileDrag={{ scale: 1.06, rotate: 0, zIndex: 30, boxShadow: "0 24px 40px -16px rgba(41,38,34,0.45)" }}
                  initial={{ opacity: 0, scale: 0.6, rotate: n.r - 12 }}
                  animate={{ opacity: 1, scale: 1, rotate: n.r }}
                  exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.25 } }}
                  transition={{ type: "spring", stiffness: 220, damping: 18, delay: n.mine ? 0 : i * 0.06 }}
                  className="absolute w-[42%] max-w-[190px] cursor-grab touch-none p-4 pb-5 font-hand text-[1.15rem] leading-snug text-charcoal shadow-[0_8px_18px_-8px_rgba(41,38,34,0.45)] active:cursor-grabbing sm:w-[30%]"
                  style={{ left: `${n.x}%`, top: `${n.y}%`, background: toneBg[n.tone] }}
                >
                  <span aria-hidden className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ff8f8f,#b0363a)] shadow" />
                  {n.text}
                  {n.mine && (
                    <button
                      type="button"
                      onClick={() => remove(n.id)}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute right-1.5 top-1 font-sans text-xs text-charcoal/50 hover:text-charcoal"
                      aria-label="Remove your note"
                    >
                      ×
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* write a note */}
          <form onSubmit={add} className="lg:col-span-4" aria-label="Write a memo">
            <div className="relative p-6 pb-7 shadow-soft" style={{ background: toneBg[tone], transform: "rotate(-1.5deg)" }}>
              <label htmlFor="memo-text" className="font-hand text-2xl text-charcoal">Your note</label>
              <textarea
                id="memo-text"
                value={text}
                onChange={(e) => { setText(e.target.value); setError(""); }}
                maxLength={90}
                rows={4}
                placeholder="Something kind, a song, a wish…"
                className="mt-3 w-full resize-none border-0 bg-transparent font-hand text-xl leading-snug text-charcoal outline-none placeholder:text-charcoal/40 focus:ring-0"
                aria-describedby="memo-help"
              />
              <p id="memo-help" className="text-right font-sans text-[0.68rem] text-charcoal/50">{text.length}/90</p>
            </div>

            <fieldset className="mt-8">
              <legend className="eyebrow">Paper</legend>
              <div className="mt-4 flex gap-3">
                {(Object.keys(toneBg) as NoteTone[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    aria-pressed={tone === t}
                    aria-label={`${t} paper`}
                    className={cn(
                      "h-9 w-9 rounded-[3px] shadow-soft transition-transform duration-300",
                      tone === t ? "scale-110 ring-2 ring-espresso ring-offset-2 ring-offset-ivory" : "hover:-translate-y-0.5",
                    )}
                    style={{ background: toneBg[t] }}
                  />
                ))}
              </div>
            </fieldset>

            {error && <p className="mt-4 text-sm text-[#9A3B2E]" role="alert">{error}</p>}
            <div className="mt-8">
              <MagneticButton type="submit">Pin it <Arrow /></MagneticButton>
            </div>
            <p className="mt-5 max-w-xs text-xs leading-relaxed text-charcoal-soft">
              Your notes stay on this device only. Come by and pin a real one on our wall.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
