"use client";

import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

type Variant = "solid" | "outline" | "ghost" | "light";

const styles: Record<Variant, string> = {
  solid: "bg-espresso text-ivory hover:bg-charcoal",
  outline: "border border-espresso/40 text-espresso hover:border-espresso hover:bg-espresso hover:text-ivory",
  ghost: "text-espresso hover:bg-espresso/5",
  light: "bg-ivory text-espresso hover:bg-white",
};

interface Props {
  children: ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  variant?: Variant;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
  strength?: number;
}

/** Pill button that leans gently toward the pointer. */
export function MagneticButton({
  children, href, external, onClick, variant = "solid", className, type = "button", disabled, ariaLabel, strength = 0.28,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };

  const cls = cn(
    "group relative inline-flex h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 text-[0.92rem] font-semibold transition-colors duration-500 ease-silk",
    styles[variant],
    disabled && "pointer-events-none opacity-50",
    className,
  );

  const inner = (
    <motion.span style={{ x, y }} className="relative z-10 inline-flex items-center gap-2.5">
      {children}
    </motion.span>
  );

  let el: ReactNode;
  if (href && external) {
    el = <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={ariaLabel}>{inner}</a>;
  } else if (href && href.startsWith("#")) {
    // in-page anchor: plain <a> so Lenis handles the smooth scroll
    el = <a href={href} className={cls} aria-label={ariaLabel}>{inner}</a>;
  } else if (href) {
    el = <Link href={href} className={cls} aria-label={ariaLabel}>{inner}</Link>;
  } else {
    el = <button type={type} onClick={onClick} disabled={disabled} className={cls} aria-label={ariaLabel}>{inner}</button>;
  }

  return (
    <motion.span
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ x, y }}
      // a small press-in so taps on phones feel acknowledged
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      className="inline-block"
      data-cursor="magnet"
    >
      {el}
    </motion.span>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={cn("h-3.5 w-3.5 transition-transform duration-500 ease-silk group-hover:translate-x-1", className)} aria-hidden>
      <path d="M3 10h13M11 4.5 16.5 10 11 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
