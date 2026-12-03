"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/*
  The café cat — an original, softly drawn cat that lives along the bottom
  of the screen. It naps when nothing is happening, wakes when you move,
  pads over toward your cursor, watches it with its eyes, and purrs (with a
  real synthesised purr) when you click it. Tap-to-purr on touch screens.
*/

type Mode = "sleep" | "sit" | "walk";

function purr() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 220;
    const am = ctx.createGain();
    am.gain.value = 0;
    const lfo = ctx.createOscillator(); // ~26 Hz flutter = purr
    lfo.frequency.value = 26;
    const depth = ctx.createGain();
    depth.gain.value = 0.5;
    lfo.connect(depth).connect(am.gain);
    const out = ctx.createGain();
    const t = ctx.currentTime;
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.9, t + 0.25);
    out.gain.linearRampToValueAtTime(0.9, t + 1.4);
    out.gain.linearRampToValueAtTime(0, t + 1.9);
    src.connect(lp).connect(am).connect(out).connect(ctx.destination);
    lfo.start();
    src.start();
    src.stop(t + 2);
    lfo.stop(t + 2);
    setTimeout(() => ctx.close(), 2300);
  } catch { /* no audio */ }
}

function CatSVG({ mode, look, step }: { mode: Mode; look: { x: number; y: number }; step: number }) {
  const sleeping = mode === "sleep";
  const walking = mode === "walk";
  const legA = walking ? Math.sin(step) * 14 : 0;
  const legB = walking ? -Math.sin(step) * 14 : 0;
  const stroke = "#4A332A";
  const fur = "#E6D9C8";
  return (
    <svg viewBox="0 0 130 90" className="h-full w-full overflow-visible" aria-hidden>
      {/* tail */}
      <motion.path
        d={sleeping ? "M30 66 C 14 70, 20 82, 44 80" : "M28 56 C 10 52, 8 32, 18 24"}
        fill="none"
        stroke={stroke}
        strokeWidth="7"
        strokeLinecap="round"
        style={{ originX: "28px", originY: "56px" }}
        animate={sleeping ? { rotate: 0 } : { rotate: [-6, 8, -6] }}
        transition={{ duration: walking ? 0.9 : 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d={sleeping ? "M30 66 C 14 70, 20 82, 44 80" : "M28 56 C 10 52, 8 32, 18 24"}
        fill="none"
        stroke={fur}
        strokeWidth="4"
        strokeLinecap="round"
        style={{ originX: "28px", originY: "56px" }}
        animate={sleeping ? { rotate: 0 } : { rotate: [-6, 8, -6] }}
        transition={{ duration: walking ? 0.9 : 2.4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* legs */}
      {!sleeping && (
        <g stroke={stroke} strokeWidth="2" fill={fur}>
          <rect x="38" y="62" width="8" height="18" rx="4" transform={`rotate(${legA} 42 64)`} />
          <rect x="48" y="62" width="8" height="18" rx="4" transform={`rotate(${legB} 52 64)`} />
          <rect x="76" y="62" width="8" height="18" rx="4" transform={`rotate(${legB} 80 64)`} />
          <rect x="86" y="62" width="8" height="18" rx="4" transform={`rotate(${legA} 90 64)`} />
        </g>
      )}

      {/* body (breathes while napping) */}
      <motion.ellipse
        cx="64"
        cy={sleeping ? 68 : 56}
        rx={sleeping ? 38 : 36}
        ry={sleeping ? 15 : 17}
        fill={fur}
        stroke={stroke}
        strokeWidth="2"
        animate={sleeping ? { scaleY: [1, 1.06, 1] } : { scaleY: 1 }}
        style={{ originY: "80px" }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* a few soft tabby stripes */}
      <g stroke="#C9AE8F" strokeWidth="3" strokeLinecap="round" opacity="0.8">
        <path d={sleeping ? "M52 58 q4 6 0 12" : "M50 44 q4 6 0 12"} fill="none" />
        <path d={sleeping ? "M62 56 q4 7 0 14" : "M60 42 q4 7 0 14"} fill="none" />
        <path d={sleeping ? "M72 57 q4 6 0 12" : "M70 43 q4 6 0 12"} fill="none" />
      </g>

      {/* head */}
      <g transform={sleeping ? "translate(-4 22) rotate(-8 100 40)" : walking ? `translate(0 ${Math.abs(Math.sin(step)) * -1.5})` : undefined}>
        <path d="M88 30 L91 10 L102 24 Z" fill={fur} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        <path d="M106 24 L118 10 L119 31 Z" fill={fur} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        <path d="M92 26 L93 16 L99 23 Z" fill="#E8A3A8" />
        <path d="M109 23 L116 16 L116 27 Z" fill="#E8A3A8" />
        <circle cx="104" cy="38" r="17" fill={fur} stroke={stroke} strokeWidth="2" />
        {sleeping ? (
          <g stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M94 38 q4 3 8 0" />
            <path d="M107 38 q4 3 8 0" />
          </g>
        ) : (
          <g>
            <ellipse cx="98" cy="36" rx="3.4" ry="4.2" fill="#FBF8F2" stroke={stroke} strokeWidth="1.2" />
            <ellipse cx="111" cy="36" rx="3.4" ry="4.2" fill="#FBF8F2" stroke={stroke} strokeWidth="1.2" />
            <circle cx={98 + look.x * 1.6} cy={36 + look.y * 1.8} r="1.9" fill={stroke} />
            <circle cx={111 + look.x * 1.6} cy={36 + look.y * 1.8} r="1.9" fill={stroke} />
          </g>
        )}
        <path d="M103 42 l1.5 1.6 l1.5 -1.6 z" fill="#C96F7A" />
        <path d="M104.5 44 q-2 3 -4 2 M104.5 44 q2 3 4 2" stroke={stroke} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <g stroke={stroke} strokeWidth="0.9" opacity="0.6">
          <path d="M92 43 l-10 -2 M92 45 l-10 2" />
          <path d="M117 43 l10 -2 M117 45 l10 2" />
        </g>
        {/* little bell collar */}
        <path d="M92 52 q12 6 24 0" stroke="#E8A3A8" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="104" cy="56" r="2.6" fill="#F2B866" stroke={stroke} strokeWidth="0.8" />
      </g>
    </svg>
  );
}

export function CafeCat() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("sleep");
  const [facing, setFacing] = useState<1 | -1>(-1);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [step, setStep] = useState(0);
  const [purring, setPurring] = useState(0);
  const [canWalk, setCanWalk] = useState(false);

  const x = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 60, damping: 18 });
  const target = useRef({ x: 0, y: 0, last: 0 });
  const modeRef = useRef<Mode>("sleep");
  modeRef.current = mode;
  const facingRef = useRef<1 | -1>(-1);
  facingRef.current = facing;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    setEnabled(true);
    setCanWalk(fine && !reduce);
    const startX = window.innerWidth * (fine ? 0.62 : 1) - (fine ? 0 : 150);
    x.set(startX);
    target.current = { x: startX, y: window.innerHeight, last: performance.now() };
    if (!fine || reduce) return;

    const onMove = (e: PointerEvent) => {
      target.current = { x: e.clientX, y: e.clientY, last: performance.now() };
      if (modeRef.current === "sleep") setTimeout(() => setMode("sit"), 500); // stretch, then wake
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let stepAcc = 0;
    const tick = () => {
      const now = performance.now();
      const t = target.current;
      const cx = x.get();
      const minX = 60, maxX = window.innerWidth - 300; // keep clear of the sound button
      const goal = Math.min(maxX, Math.max(minX, t.x - 65));
      const dist = goal - cx;
      const idle = now - t.last > 9000;

      if (idle && modeRef.current !== "sleep") setMode("sleep");
      else if (modeRef.current !== "sleep") {
        if (Math.abs(dist) > 90) {
          if (modeRef.current !== "walk") setMode("walk");
          x.set(cx + Math.sign(dist) * Math.min(2.4, Math.abs(dist) * 0.05 + 0.8));
          setFacing(dist > 0 ? 1 : -1);
          stepAcc += 0.28;
          setStep(stepAcc);
        } else if (modeRef.current === "walk") setMode("sit");
      }
      // eyes follow the cursor
      const catY = window.innerHeight - 50;
      const dx = (t.x - (cx + 65)) / 300;
      const dy = (t.y - catY) / 300;
      const lx = Math.round(Math.max(-1, Math.min(1, dx)) * facingRef.current * 10) / 10;
      const ly = Math.round(Math.max(-1, Math.min(1, dy)) * 10) / 10;
      setLook((l) => (l.x === lx && l.y === ly ? l : { x: lx, y: ly }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!enabled) return null;

  const onPet = () => {
    purr();
    setPurring((n) => n + 1);
    setMode("sit");
    target.current.last = performance.now();
    if (!canWalk) setTimeout(() => setMode("sleep"), 6000); // touch screens: back to napping
  };

  return (
    <motion.div
      className="pointer-events-none fixed bottom-0 left-0 z-[84] h-[78px] w-[112px] md:h-[90px] md:w-[130px]"
      style={{ x: canWalk ? sx : undefined, left: canWalk ? 0 : 12 }}
    >
      <button
        type="button"
        onClick={onPet}
        aria-label="Pet the café cat"
        className="pointer-events-auto relative block h-full w-full"
        style={{ transform: `scaleX(${facing})` }}
        data-cursor="pet"
      >
        <CatSVG mode={mode} look={look} step={step} />
      </button>

      {/* zzz while napping */}
      <AnimatePresence>
        {mode === "sleep" && (
          <motion.div className="absolute -top-6 right-2 font-hand text-lg text-espresso/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {["z", "z", "Z"].map((z, i) => (
              <motion.span
                key={i}
                className="absolute"
                style={{ left: i * 9 }}
                animate={{ y: [0, -18], opacity: [0, 1, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.7 }}
              >
                {z}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* purr~ and hearts when petted */}
      <AnimatePresence>
        {purring > 0 && (
          <motion.div
            key={purring}
            className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap font-hand text-xl text-rose-neon"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: [0, 1, 1, 0], y: -18 }}
            transition={{ duration: 1.8 }}
            onAnimationComplete={() => setPurring(0)}
          >
            purr~ ♡
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute text-base"
                style={{ left: 10 + i * 18, top: 4 }}
                initial={{ y: 0, opacity: 1 }}
                animate={{ y: -26 - i * 8, opacity: 0, x: (i - 1) * 10 }}
                transition={{ duration: 1.4, delay: i * 0.15 }}
              >
                ♥
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
