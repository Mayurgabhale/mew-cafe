"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Custom cursor for fine pointers only (desktop). A small espresso dot plus a
 * trailing ring that swells over interactive elements and shows "View" on
 * elements marked data-cursor="view".
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "hover" | "view">("default");
  const [hidden, setHidden] = useState(true);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.documentElement.classList.add("has-custom-cursor");

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHidden(false);
      const t = e.target as HTMLElement | null;
      const view = t?.closest("[data-cursor='view']");
      const hover = t?.closest("a, button, [role='button'], input, textarea, select, label, [data-cursor]");
      setMode(view ? "view" : hover ? "hover" : "default");
    };
    const leave = () => setHidden(true);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;

  const ring = mode === "view" ? 84 : mode === "hover" ? 52 : 34;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[95]" style={{ opacity: hidden ? 0 : 1 }}>
      <motion.div
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-espresso"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
      />
      <motion.div
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border border-espresso/40"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: ring,
          height: ring,
          backgroundColor: mode === "view" ? "rgba(74,51,42,0.92)" : "rgba(74,51,42,0)",
        }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        {mode === "view" && (
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ivory">View</span>
        )}
      </motion.div>
    </div>
  );
}
