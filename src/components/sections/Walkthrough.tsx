"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { exploreInput } from "@/components/three/walkthrough/exploreInput";
import { site } from "@/config/site";
import { useInView, useQuality3D } from "@/hooks/useCan3D";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { NeonSign } from "@/components/decor/Decor";
import { whatsappLink } from "@/lib/utils";
import { HeroFallback } from "./HeroFallback";
import { useTimeOfDay } from "@/components/providers/TimeOfDay";

const WalkthroughScene = dynamic(() => import("@/components/three/walkthrough/WalkthroughScene"), {
  ssr: false,
  loading: () => null,
});

const ease = [0.22, 1, 0.36, 1] as const;

/** A caption that fades in for one stretch of the walk. */
/** 0 before a → rises to 1 by b → holds → falls back to 0 by d (scaled to lo..hi). */
function ramp(v: number, a: number, b: number, c: number, d: number, lo: number, hi: number) {
  let t: number;
  if (v <= a || v >= d) t = 0;
  else if (v < b) t = (v - a) / (b - a);
  else if (v <= c) t = 1;
  else t = (d - v) / (d - c);
  return lo + (hi - lo) * t;
}

function Chapter({
  progress,
  range,
  children,
  align = "left",
  placement = "bottom",
}: { progress: MotionValue<number>; range: [number, number]; children: ReactNode; align?: "left" | "center" | "right"; placement?: "top" | "bottom" }) {
  const [a, b] = range;
  const fadeIn = a + (b - a) * 0.2;
  const fadeOut = a + (b - a) * 0.8;
  // Function form on purpose: Motion 12 hands array-form scroll transforms to the
  // browser's native animation engine, which rejects ranges outside 0–1 (the first
  // and last captions deliberately start before 0 / end after 1).
  const opacity = useTransform(progress, (v) => ramp(v, a, fadeIn, fadeOut, b, 0, 1));
  const y = useTransform(progress, (v) => (v < fadeIn ? 30 * (1 - ramp(v, a, fadeIn, b, b, 0, 1)) : -30 * (1 - ramp(v, a, a, fadeOut, b, 0, 1))));
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <motion.div
      style={{ opacity, y, pointerEvents }}
      className={
        "absolute inset-x-0 px-6 md:px-16 " +
        (placement === "top" ? "bottom-32 md:bottom-auto md:top-40 " : "bottom-32 md:bottom-24 ") +
        (align === "center" ? "text-center" : align === "right" ? "md:flex md:justify-end md:text-right" : "")
      }
    >
      <div className={align === "center" ? "mx-auto max-w-2xl" : "max-w-xl"}>{children}</div>
    </motion.div>
  );
}

function Card({ eyebrow, title, korean, children }: { eyebrow: string; title: string; korean?: string; children?: ReactNode }) {
  return (
    <div className="glass rounded-[18px] p-5 sm:p-7 md:rounded-[22px] md:p-9">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 font-serif text-display-md text-espresso text-balance">{title}</h2>
      {korean && <p lang="ko" className="mt-2 font-hand text-2xl text-wood">{korean}</p>}
      {children && <div className="mt-5 text-[1.02rem] leading-relaxed text-charcoal-soft">{children}</div>}
    </div>
  );
}

/** Saves the current 3D view as a ~4K PNG (page text and buttons are not included). */
function PhotoButton({ className = "" }: { className?: string }) {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  useEffect(() => {
    const done = (e: Event) => {
      const ok = (e as CustomEvent<{ ok: boolean }>).detail?.ok;
      setState(ok ? "saved" : "failed");
      setTimeout(() => setState("idle"), 2200);
    };
    window.addEventListener("mew:photo-done", done);
    return () => window.removeEventListener("mew:photo-done", done);
  }, []);
  const label = { idle: "Take photo", saving: "Saving…", saved: "Saved to downloads", failed: "Couldn't save, try again" }[state];
  return (
    <motion.button
      type="button"
      disabled={state === "saving"}
      onClick={() => {
        setState("saving");
        window.dispatchEvent(new Event("mew:photo"));
      }}
      whileTap={{ scale: 0.95 }}
      aria-live="polite"
      className={"glass-chip pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.82rem] font-semibold text-espresso transition hover:bg-white/70 disabled:opacity-70 " + className}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M3 6.5h3l1.5-2h5L14 6.5h3v9H3z" />
        <circle cx="10" cy="11" r="3" />
      </svg>
      {label}
    </motion.button>
  );
}

/** On-screen help + arrow pad while exploring freely. */
function ExploreHud({ onExit }: { onExit: () => void }) {
  const hold = (k: "f" | "b" | "l" | "r") => ({
    onPointerDown: () => (exploreInput[k] = 1),
    onPointerUp: () => (exploreInput[k] = 0),
    onPointerLeave: () => (exploreInput[k] = 0),
    onPointerCancel: () => (exploreInput[k] = 0),
  });
  const pad = "grid h-14 w-14 place-items-center rounded-full text-espresso active:bg-espresso active:text-ivory select-none touch-none";
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-none absolute inset-0 z-20">
      <div className="glass-chip pointer-events-auto absolute left-1/2 top-24 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-[0.88rem] font-semibold text-espresso sm:gap-4 sm:text-[0.92rem]">
        <span className="hidden md:inline">Drag to look · WASD / arrows to walk · Esc to leave</span>
        <span className="md:hidden">Drag to look · arrows to walk</span>
        <button type="button" onClick={onExit} className="min-h-11 shrink-0 rounded-full bg-espresso px-4 text-ivory">Back to tour</button>
      </div>
      <div className="absolute bottom-24 right-8 hidden md:block">
        <PhotoButton />
      </div>
      <div className="glass-chip pointer-events-auto absolute bottom-24 left-1/2 grid -translate-x-1/2 grid-cols-3 gap-1 rounded-[28px] p-1.5 md:bottom-24 md:left-8 md:translate-x-0" aria-label="Walk controls">
        <span />
        <button type="button" aria-label="Walk forward" className={pad} {...hold("f")}>▲</button>
        <span />
        <button type="button" aria-label="Step left" className={pad} {...hold("l")}>◀</button>
        <button type="button" aria-label="Walk back" className={pad} {...hold("b")}>▼</button>
        <button type="button" aria-label="Step right" className={pad} {...hold("r")}>▶</button>
      </div>
    </motion.div>
  );
}

/**
 * Home-page hero as a scroll-driven walk into the café:
 * street → door opens → inside → past the memo pillar and long table → menu board.
 */
export function Walkthrough() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const quality = useQuality3D();
  const can3D = quality === "full" || quality === "lite";
  const inView = useInView(stage);
  const [ready, setReady] = useState(false);
  const wa = whatsappLink();
  const { phase } = useTimeOfDay();
  const lenis = useLenis();
  const [exploring, setExploring] = useState(false);

  // Free exploration: freeze page scroll, Esc to leave
  useEffect(() => {
    if (!exploring) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExploring(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      Object.assign(exploreInput, { f: 0, b: 0, l: 0, r: 0 });
    };
  }, [exploring, lenis]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  return (
    <section ref={ref} data-tod-exempt className="relative h-[520vh] md:h-[700vh]" aria-label="Step inside MEW CAFÉ">
      <div ref={stage} className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* scene (touch-none while exploring so drags look around instead of scrolling) */}
        <div className={"absolute inset-0" + (exploring ? " touch-none" : "")}>
          <HeroFallback />
          {can3D && (
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: ready ? 1 : 0 }}
              transition={{ duration: 1.4, ease }}
            >
              <WalkthroughScene lite={quality === "lite"} scroll={scrollYProgress} active={inView} phase={phase} exploring={exploring} onReady={() => setReady(true)} />
            </motion.div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-charcoal/35 to-transparent" />
        </div>

        {exploring && <ExploreHud onExit={() => setExploring(false)} />}
        <div className={exploring ? "pointer-events-none opacity-0 transition-opacity duration-500" : "transition-opacity duration-500"}>
        {/* 1 — on the street */}
        <Chapter progress={scrollYProgress} range={[-0.1, 0.17]} placement="top">
          <div className="glass inline-block w-full max-w-md rounded-[20px] px-5 py-5 sm:px-7 sm:py-6 md:w-auto md:rounded-[24px]">
            <p className="eyebrow">Korean-inspired café in {site.address.city}</p>
            <h1 className="mt-2 font-serif text-[clamp(2.3rem,5vw,4.4rem)] font-light md:mt-3 leading-[0.95] tracking-[-0.03em] text-espresso">
              MEW <span className="italic">CAFÉ</span>
            </h1>
            <p className="mt-1.5 font-serif text-lg font-light text-espresso md:mt-2 md:text-xl">{site.tagline}</p>
            <div className="mt-4 flex flex-wrap gap-2.5 md:mt-5 md:gap-3">
              <MagneticButton href="#menu">Explore Menu <Arrow /></MagneticButton>
              <MagneticButton href="#visit" variant="outline">Find Us</MagneticButton>
            </div>
          </div>
        </Chapter>

        {/* 2 — the door opens */}
        <Chapter progress={scrollYProgress} range={[0.17, 0.38]} align="center">
          <div className="inline-block">
            <NeonSign sub={<span>come on in</span>}>
              <span lang="ko">어서오세요</span>
            </NeonSign>
          </div>
        </Chapter>

        {/* 3 — the memo pillar */}
        <Chapter progress={scrollYProgress} range={[0.4, 0.56]} align="right">
          <Card eyebrow="Inside, by the memo pillar" title="Every note is someone's little pause." korean="메모 한 장 남겨 주세요">
            Pin a wish, a song or a kind word — or leave one on our{" "}
            <a href="#memo" className="link-underline text-espresso">online memo wall</a>.
          </Card>
        </Chapter>

        {/* 4 — the long table */}
        <Chapter progress={scrollYProgress} range={[0.56, 0.7]}>
          <Card eyebrow="Inside, at the long table" title="Warm bulbs, rattan lamps, room for friends." korean="천천히 쉬어 가세요">
            Birch and green chairs, linen runners, yellow flowers on every table — and nobody hurrying you out.
          </Card>
        </Chapter>

        {/* 5 — the counter + menu board */}
        <Chapter progress={scrollYProgress} range={[0.7, 0.85]} align="center">
          <Card eyebrow="At the counter" title="What can we make for you today?" korean="오늘의 메뉴">
            <p>Seoul café classics, ceremonial matcha and Indian favourites — from cutting chai to kimchi vada pav.</p>
          </Card>
        </Chapter>

        {/* 6 — turn around: the signature view */}
        <Chapter progress={scrollYProgress} range={[0.9, 1.2]}>
          <div className="glass max-w-md rounded-[20px] p-5 sm:p-6 md:rounded-[24px] md:p-7">
            <p className="eyebrow">Welcome to MEW</p>
            <h2 className="mt-3 font-serif text-4xl font-light leading-tight text-espresso">Stay a while.</h2>
            <p lang="ko" className="mt-1 font-hand text-2xl text-wood">잠시 쉬어 가세요</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {can3D && (
                <MagneticButton onClick={() => setExploring(true)}>Explore the café ✦</MagneticButton>
              )}
              <MagneticButton href="#menu" variant={can3D ? "outline" : "solid"}>See the full menu <Arrow /></MagneticButton>
              {wa ? (
                <MagneticButton href={wa} external variant="outline">Order on WhatsApp</MagneticButton>
              ) : (
                <MagneticButton href="#visit" variant="outline">Find us</MagneticButton>
              )}
            </div>
          </div>
        </Chapter>

        </div>
        {/* scroll cue + progress */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="pointer-events-none absolute bottom-[6.5rem] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-6"
          aria-hidden
        >
          <span className="glass-chip rounded-full px-4 py-2.5 text-[0.8rem] font-semibold text-espresso">
            <span className="md:hidden">Swipe up to step inside</span>
            <span className="hidden md:inline">Scroll to step inside</span>
          </span>
          <motion.span
            className="block h-8 w-px bg-ivory"
            animate={reduce ? undefined : { scaleY: [0.3, 1, 0.3], originY: 0 }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-ivory/30" aria-hidden>
          <motion.div className="h-full bg-honey" style={{ width: bar }} />
        </div>
        {!exploring && (
          <div className="absolute right-5 top-36 hidden md:right-10 md:top-40 md:block">
            <PhotoButton />
          </div>
        )}
        <a
          href="#intro"
          className="glass-chip absolute right-4 top-[5.5rem] inline-flex min-h-11 items-center rounded-full px-4 text-[0.82rem] font-semibold text-espresso transition hover:bg-white/70 sm:right-5 md:right-10 md:top-28"
        >
          Skip the tour ↓
        </a>
      </div>
    </section>
  );
}
