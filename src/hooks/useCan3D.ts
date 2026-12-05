"use client";

import { useEffect, useState } from "react";

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/**
 * Decides whether a WebGL scene is worth rendering on this device.
 * Returns null while undecided (SSR / first paint) so callers can show the
 * static fallback immediately and upgrade progressively.
 */
export function useCan3D({ minWidth = 768 }: { minWidth?: number } = {}) {
  const [can, setCan] = useState<boolean | null>(null);

  useEffect(() => {
    const nav = navigator as NavigatorExtras;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia(`(min-width: ${minWidth}px)`).matches;
    const cores = nav.hardwareConcurrency ?? 4;
    const memory = nav.deviceMemory ?? 8;
    const saveData = nav.connection?.saveData === true;
    const slowNet = /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");

    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch { webgl = false; }

    setCan(webgl && wide && !reduce && !saveData && !slowNet && cores >= 4 && memory >= 4);
  }, [minWidth]);

  return can;
}

export type Quality3D = "off" | "lite" | "full";

/**
 * Picks how much 3D this device gets:
 *  full — laptops/desktops/tablets: every effect
 *  lite — phones: same café, lighter textures, no post-effects, fewer pixels
 *  off  — no WebGL, reduced motion, data saver, 2G, or very low-end hardware
 * Returns null until decided (SSR / first paint).
 */
export function useQuality3D() {
  const [q, setQ] = useState<Quality3D | null>(null);
  useEffect(() => {
    const nav = navigator as NavigatorExtras;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = nav.connection?.saveData === true;
    const slowNet = /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");
    const cores = nav.hardwareConcurrency ?? 4;
    const memory = nav.deviceMemory ?? 4; // iOS Safari doesn't report it
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch { webgl = false; }
    if (!webgl || reduce || saveData || slowNet || memory < 2 || cores < 2) return setQ("off");
    const phone = window.matchMedia("(max-width: 767px)").matches || window.matchMedia("(pointer: coarse) and (max-width: 1024px)").matches;
    setQ(phone || cores < 4 || memory < 4 ? "lite" : "full");
  }, []);
  return q;
}

/** True once the element has come near the viewport (for lazy-mounting heavy work). */
export function useNearViewport<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "200px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, near]);
  return near;
}

/** Live visibility — used to pause render loops when a canvas is off-screen. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}
