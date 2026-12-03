"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

/** Elegant first-visit intro (once per session, skipped under reduced motion). */
export function Loader() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = sessionStorage.getItem("mew-intro") === "1"; } catch { /* storage unavailable */ }
    if (reduce || seen) { setShow(false); return; }
    try { sessionStorage.setItem("mew-intro", "1"); } catch { /* ignore */ }
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!show) document.documentElement.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#2A221D]"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          {/* a single Edison bulb warms up… */}
          <motion.div
            className="absolute top-0 flex flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <span className="block h-[22vh] w-px bg-ivory/30" />
            <motion.span
              className="block h-6 w-4 rounded-b-full rounded-t-[40%] bg-[#FFE2AE]"
              initial={{ boxShadow: "0 0 0px rgba(255,200,120,0)" }}
              animate={{ boxShadow: ["0 0 0px rgba(255,200,120,0)", "0 0 60px 20px rgba(255,200,120,0.45)", "0 0 40px 12px rgba(255,200,120,0.35)"] }}
              transition={{ duration: 1.4, times: [0, 0.6, 1] }}
            />
          </motion.div>
          {/* …then the neon flickers on */}
          <motion.p
            className="neon-rose font-hand text-[clamp(4rem,12vw,8rem)] font-bold leading-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1, 0.2, 1, 0.5, 1] }}
            transition={{ duration: 1.5, delay: 0.3, times: [0, 0.2, 0.35, 0.45, 0.6, 0.7, 1] }}
          >
            mew
          </motion.p>
          <motion.p
            lang="ko"
            className="neon-honey mt-3 font-hand text-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.4 }}
          >
            어서오세요 · welcome in
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
