"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { site } from "@/config/site";
import { useCan3D, useInView } from "@/hooks/useCan3D";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { HeroFallback } from "./HeroFallback";
import { NeonSign } from "@/components/decor/Decor";

// Three.js is only downloaded when the device can actually use it.
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false, loading: () => null });

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ allow3D = true }: { allow3D?: boolean } = {}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const can3D = useCan3D();
  const inView = useInView(ref);
  const [ready, setReady] = useState(false);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "28%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const delay = 0.2; // after the intro loader lifts on first visit it's already mostly done

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] w-full overflow-hidden" aria-label="Welcome to MEW CAFÉ">
      {/* Scene */}
      <div className="absolute inset-0">
        <HeroFallback />
        {can3D && allow3D && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 1.6, ease }}
          >
            <HeroScene scroll={scrollYProgress} active={inView} onReady={() => setReady(true)} />
          </motion.div>
        )}
        {/* soft legibility wash on the text side only */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[linear-gradient(90deg,rgba(245,240,232,0.82)_0%,rgba(245,240,232,0.35)_42%,transparent_65%)] md:w-[70%]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ivory to-transparent" />
      </div>

      {/* Copy */}
      <motion.div style={{ opacity: fade }} className="container relative z-10 flex h-full flex-col justify-end pb-14 pt-28 md:justify-center md:pb-0">
        <motion.div
          className="mb-8 hidden origin-left scale-[0.8] md:block"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.9, duration: 0.2 }}
        >
          <NeonSign sub={<span lang="ko">어서오세요</span>}>welcome in</NeonSign>
        </motion.div>
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: delay + 0.1, ease }}
        >
          Korean-inspired café · {site.address.city}
        </motion.p>

        <motion.h1 style={{ y: titleY }} className="mt-6 text-display-xl font-light text-espresso" aria-label={site.name}>
          {["MEW", "CAFÉ"].map((w, i) => (
            <span key={w} className="block overflow-hidden pb-[0.04em]">
              <motion.span
                className={i === 1 ? "block pl-[0.6em] italic md:pl-[0.9em]" : "block"}
                initial={{ y: reduce ? 0 : "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.4, delay: delay + 0.2 + i * 0.12, ease }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </motion.h1>

        <motion.div
          className="mt-8 flex max-w-md flex-col gap-8 md:mt-10"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: delay + 0.6, ease }}
        >
          <p className="font-serif text-2xl font-light leading-snug text-espresso md:text-[1.75rem]">
            {site.tagline}
          </p>
          <div className="flex flex-wrap gap-3">
            <MagneticButton href="#menu">Explore Menu <Arrow /></MagneticButton>
            <MagneticButton href="#visit" variant="outline">Find Us</MagneticButton>
          </div>
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <motion.div
        className="absolute bottom-8 right-6 z-10 hidden items-center gap-3 md:flex lg:right-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 1.2, duration: 1 }}
        aria-hidden
      >
        <span className="eyebrow">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-espresso/15">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-espresso"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
