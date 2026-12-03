"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Interior decor, drawn in code so it stays crisp and weighs almost nothing:
   Edison bulbs, rattan pendants, hanging ivy, a neon sign, an OPEN plaque
   and handwritten notes. Purely decorative pieces are aria-hidden.
   ────────────────────────────────────────────────────────────────────────── */

/** One Edison bulb on a cord, with a warm bloom. */
function Bulb({ drop, delay, size = 1 }: { drop: number; delay: number; size?: number }) {
  return (
    <div
      className="flex origin-top animate-sway flex-col items-center motion-reduce:animate-none"
      style={{ animationDelay: `${delay}s`, animationDuration: `${5 + (delay % 3)}s` }}
    >
      <span className="block w-px bg-charcoal/60" style={{ height: drop }} />
      <span className="block h-2 w-1.5 rounded-[1px] bg-[#3a2a1f]" style={{ transform: `scale(${size})` }} />
      <span className="relative block" style={{ transform: `scale(${size})` }}>
        <span className="bulb-glow pointer-events-none absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 animate-glow rounded-full" />
        <svg viewBox="0 0 20 28" className="relative h-7 w-5">
          <defs>
            <radialGradient id="bulb-g" cx="0.5" cy="0.55" r="0.6">
              <stop offset="0" stopColor="#FFF4D6" />
              <stop offset="0.5" stopColor="#FFD79A" stopOpacity="0.95" />
              <stop offset="1" stopColor="#E9A24E" stopOpacity="0.55" />
            </radialGradient>
          </defs>
          <path d="M7 0h6v4c0 2 6 6 6 13a9 9 0 0 1-18 0C1 10 7 6 7 4z" fill="url(#bulb-g)" />
          <path d="M8.5 8 10 18l1.5-10" fill="none" stroke="#FF9A3C" strokeWidth="0.9" />
        </svg>
      </span>
    </div>
  );
}

/** A row of Edison bulbs hanging at varied lengths from the top of a section. */
export function BulbString({ count = 7, className, maxDrop = 120 }: { count?: number; className?: string; maxDrop?: number }) {
  const drops = Array.from({ length: count }, (_, i) => 30 + ((i * 53) % 7) * (maxDrop / 7));
  return (
    <div aria-hidden className={cn("tod-glow pointer-events-none flex justify-around", className)}>
      {drops.map((d, i) => (
        <Bulb key={i} drop={d} delay={i * 0.7} size={i % 3 === 0 ? 1.15 : 1} />
      ))}
    </div>
  );
}

/** Woven rattan dome pendant with warm light spilling below. */
export function RattanLamp({ className, cord = 80, width = 180 }: { className?: string; cord?: number; width?: number }) {
  return (
    <div aria-hidden className={cn("tod-glow pointer-events-none flex origin-top animate-sway-slow flex-col items-center motion-reduce:animate-none", className)}>
      <span className="block w-px bg-charcoal/60" style={{ height: cord }} />
      <div className="relative" style={{ width }}>
        <svg viewBox="0 0 200 100" className="relative z-10 w-full">
          <defs>
            <pattern id="rattan" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="8" height="8" fill="#C9995E" />
              <path d="M0 4h8M4 0v8" stroke="#8B5E3C" strokeWidth="1.6" />
            </pattern>
            <linearGradient id="rattan-shade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#000" stopOpacity="0.25" />
              <stop offset="0.45" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <path d="M100 4C46 4 8 46 4 96h192C192 46 154 4 100 4z" fill="url(#rattan)" />
          <path d="M100 4C46 4 8 46 4 96h192C192 46 154 4 100 4z" fill="url(#rattan-shade)" />
          <ellipse cx="100" cy="96" rx="96" ry="5" fill="#FFE2AE" />
        </svg>
        <div className="absolute left-1/2 top-[80%] h-[260%] w-[180%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(255,215,154,0.45),transparent_65%)]" />
      </div>
    </div>
  );
}

/** Trailing ivy along a top edge (SVG vines with leaves). */
export function Ivy({ className, flip = false }: { className?: string; flip?: boolean }) {
  const reduce = useReducedMotion();
  const vines = [
    { x: 20, len: 120 }, { x: 70, len: 70 }, { x: 115, len: 150 }, { x: 170, len: 90 },
    { x: 215, len: 130 }, { x: 265, len: 60 }, { x: 310, len: 110 }, { x: 360, len: 80 },
  ];
  return (
    <svg aria-hidden viewBox="0 0 380 170" className={cn("pointer-events-none", flip && "-scale-x-100", className)}>
      <path d="M0 8 C60 18 120 0 190 10 S320 4 380 12" stroke="#4E6B3D" strokeWidth="2.5" fill="none" />
      {vines.map((v, i) => (
        <motion.g
          key={i}
          style={{ originX: `${v.x}px`, originY: "10px" }}
          animate={reduce ? undefined : { rotate: [-2, 2, -2] }}
          transition={{ duration: 6 + (i % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
        >
          <path d={`M${v.x} 10 q ${i % 2 ? 6 : -6} ${v.len / 2} 0 ${v.len}`} stroke="#4E6B3D" strokeWidth="1.2" fill="none" />
          {Array.from({ length: Math.floor(v.len / 16) }, (_, j) => {
            const y = 18 + j * 16;
            const side = j % 2 ? 1 : -1;
            return (
              <path
                key={j}
                d={`M${v.x} ${y} q ${side * 9} -6 ${side * 13} 2 q ${side * -6} 7 ${side * -13} -2z`}
                fill={j % 3 === 0 ? "#8FB070" : "#5E7F4A"}
              />
            );
          })}
        </motion.g>
      ))}
    </svg>
  );
}

/**
 * Neon sign: a rounded tube frame with cat ears, flickering on when it enters
 * view. One tasteful accent per screen — not a wall of neon.
 */
export function NeonSign({
  children,
  sub,
  tone = "rose",
  className,
}: { children: ReactNode; sub?: ReactNode; tone?: "rose" | "honey"; className?: string }) {
  const reduce = useReducedMotion();
  const stroke = tone === "rose" ? "#FFB3CB" : "#FFE3A6";
  return (
    <motion.div
      className={cn("tod-glow relative inline-flex flex-col items-center px-8 pb-5 pt-7", className)}
      initial={reduce ? false : { opacity: 0.15 }}
      whileInView={reduce ? undefined : { opacity: [0.15, 1, 0.3, 1, 0.6, 1] }}
      viewport={{ once: true }}
      transition={{ duration: 1.4, times: [0, 0.2, 0.3, 0.45, 0.55, 1] }}
    >
      <svg aria-hidden viewBox="0 0 300 160" preserveAspectRatio="none" className={cn("absolute inset-0 h-full w-full", tone === "rose" ? "neon-stroke-rose" : "neon-stroke-honey")}>
        <rect x="6" y="20" width="288" height="134" rx="40" fill="rgba(42,34,29,0.92)" stroke={stroke} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d="M100 22 112 4 124 22M176 22 188 4 200 22" fill="none" stroke={stroke} strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={cn("relative font-hand text-4xl font-bold leading-none md:text-5xl", tone === "rose" ? "neon-rose" : "neon-honey", "animate-flicker motion-reduce:animate-none")}>
        {children}
      </span>
      {sub && (
        <span className={cn("relative mt-2 font-hand text-lg leading-none", tone === "rose" ? "neon-honey" : "neon-rose")}>{sub}</span>
      )}
    </motion.div>
  );
}

/** Wooden OPEN plaque hanging on a twisted cord, gently swinging. */
export function OpenSign({ hours, className }: { hours?: string | null; className?: string }) {
  return (
    <div className={cn("inline-flex origin-top animate-sway flex-col items-center motion-reduce:animate-none", className)}>
      <svg aria-hidden viewBox="0 0 120 40" className="h-8 w-28">
        <path d="M10 40 60 4 110 40" fill="none" stroke="#B9A58C" strokeWidth="2" strokeDasharray="3 2" />
        <circle cx="60" cy="4" r="3" fill="#8B5E3C" />
      </svg>
      <div className="relative -mt-1 rounded-md border-2 border-[#B88A55] bg-[linear-gradient(160deg,#E4BF86,#C99659)] px-6 py-3 text-center shadow-soft">
        <p lang="ko" className="font-hand text-sm text-espresso/80">어서오세요!</p>
        <p className="font-serif text-3xl tracking-[0.12em] text-espresso">OPEN</p>
        <div className="my-1.5 h-px bg-espresso/40" />
        <p className="font-hand text-sm text-espresso/80">
          <span lang="ko">영업시간</span> · {hours ?? "hours soon"}
        </p>
      </div>
    </div>
  );
}

/** Handwritten paper note held by a strip of washi tape. */
export function HandNote({
  children,
  className,
  tone = "paper",
  rotate = -2,
}: { children: ReactNode; className?: string; tone?: "paper" | "yellow" | "pink" | "blue"; rotate?: number }) {
  const bg = { paper: "#FBF8F2", yellow: "#FBE68A", pink: "#F8C9D4", blue: "#BFD8F2" }[tone];
  return (
    <div
      className={cn("relative px-5 pb-5 pt-6 font-hand text-lg leading-snug text-charcoal shadow-soft", className)}
      style={{ background: bg, transform: `rotate(${rotate}deg)` }}
    >
      <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#E8D9B8]/80" />
      {children}
    </div>
  );
}
