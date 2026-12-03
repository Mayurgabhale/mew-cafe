"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { useTimeOfDay, type Phase } from "@/components/providers/TimeOfDay";

const moods: Record<Phase, string> = {
  morning: "morning light ☀",
  afternoon: "slow afternoon",
  golden: "golden hour ✦",
  night: "evening at MEW ☾",
};

function click() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.value = 1800;
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.06);
    setTimeout(() => ctx.close(), 200);
  } catch { /* audio unavailable */ }
}

/**
 * A pull-cord light switch hanging under the logo. Tug it (or click / press
 * Enter) to switch the café between daytime and evening lights.
 */
export function PullCord() {
  const { phase, lightsOn, toggleLights, timeLabel, overridden, resetToAuto } = useTimeOfDay();
  const reduce = useReducedMotion();
  const y = useMotionValue(0);
  const cord = useTransform(y, (v) => 54 + Math.max(0, v));
  const [hint, setHint] = useState(false);
  const dragged = useRef(false);

  const pull = () => {
    click();
    toggleLights();
  };

  return (
    <div className="pointer-events-none fixed left-6 top-[64px] z-[49] hidden md:block lg:left-12" aria-live="polite">
      <motion.span className="absolute left-[7px] top-0 block w-px bg-espresso/50" style={{ height: cord }} aria-hidden />
      <motion.button
        type="button"
        aria-label={lightsOn ? "Pull to switch the café lights off" : "Pull to switch the café lights on"}
        aria-pressed={lightsOn}
        onClick={() => {
          if (dragged.current) return; // the drag already handled it
          pull();
        }}
        onHoverStart={() => setHint(true)}
        onHoverEnd={() => setHint(false)}
        drag={reduce ? false : "y"}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.9 }}
        dragSnapToOrigin
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 30) pull();
          setTimeout(() => (dragged.current = false), 50);
        }}
        style={{ y }}
        className="pointer-events-auto absolute left-0 top-[52px] grid h-4 w-4 cursor-grab place-items-center rounded-full bg-[radial-gradient(circle_at_35%_35%,#C9995E,#6B4A33)] shadow-soft active:cursor-grabbing"
        data-cursor="pull"
      >
        <span className={`h-1.5 w-1.5 rounded-full ${lightsOn ? "bg-honey-glow shadow-[0_0_10px_3px_rgba(255,215,154,0.9)]" : "bg-ivory/60"}`} />
      </motion.button>

      <div className="absolute left-7 top-[46px] whitespace-nowrap font-hand text-[0.95rem] leading-tight text-espresso/80">
        <span>Pune · {timeLabel || "…"}</span>
        <br />
        <span className="text-wood">{moods[phase]}</span>
        {overridden && (
          <button
            type="button"
            onClick={resetToAuto}
            className="pointer-events-auto ml-2 font-sans text-[0.6rem] uppercase tracking-[0.14em] text-espresso/50 underline-offset-2 hover:underline"
          >
            follow real time
          </button>
        )}
      </div>

      <AnimatePresence>
        {hint && (
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="absolute left-7 top-[92px] whitespace-nowrap rounded-full bg-espresso px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ivory"
          >
            pull for {lightsOn ? "daylight" : "evening lights"}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
