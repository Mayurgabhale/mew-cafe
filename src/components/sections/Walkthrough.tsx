"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";
import { site } from "@/config/site";
import { useCan3D, useInView } from "@/hooks/useCan3D";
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
  const opacity = useTransform(progress, [a, fadeIn, fadeOut, b], [0, 1, 1, 0]);
  const y = useTransform(progress, [a, fadeIn, fadeOut, b], [30, 0, 0, -30]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <motion.div
      style={{ opacity, y, pointerEvents }}
      className={
        "absolute inset-x-0 px-6 md:px-16 " +
        (placement === "top" ? "top-36 md:top-40 " : "bottom-16 md:bottom-24 ") +
        (align === "center" ? "text-center" : align === "right" ? "flex justify-end text-right" : "")
      }
    >
      <div className={align === "center" ? "mx-auto max-w-2xl" : "max-w-xl"}>{children}</div>
    </motion.div>
  );
}

function Card({ eyebrow, title, korean, children }: { eyebrow: string; title: string; korean?: string; children?: ReactNode }) {
  return (
    <div className="rounded-[4px] bg-ivory/85 p-7 shadow-lift backdrop-blur-md md:p-9">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 font-serif text-display-md text-espresso text-balance">{title}</h2>
      {korean && <p lang="ko" className="mt-2 font-hand text-2xl text-wood">{korean}</p>}
      {children && <div className="mt-5 text-[1.02rem] leading-relaxed text-charcoal-soft">{children}</div>}
    </div>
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
  const can3D = useCan3D();
  const inView = useInView(stage);
  const [ready, setReady] = useState(false);
  const wa = whatsappLink();
  const { phase } = useTimeOfDay();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  return (
    <section ref={ref} data-tod-exempt className="relative h-[700vh]" aria-label="Step inside MEW CAFÉ">
      <div ref={stage} className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* scene */}
        <div className="absolute inset-0">
          <HeroFallback />
          {can3D && (
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: ready ? 1 : 0 }}
              transition={{ duration: 1.4, ease }}
            >
              <WalkthroughScene scroll={scrollYProgress} active={inView} phase={phase} onReady={() => setReady(true)} />
            </motion.div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-charcoal/35 to-transparent" />
        </div>

        {/* 1 — on the street */}
        <Chapter progress={scrollYProgress} range={[-0.1, 0.17]} placement="top">
          <div className="inline-block max-w-md rounded-[4px] bg-ivory/80 px-6 py-5 shadow-soft backdrop-blur-md md:px-7 md:py-6">
            <p className="eyebrow">Korean-inspired café · {site.address.city}</p>
            <h1 className="mt-3 font-serif text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[0.95] tracking-[-0.03em] text-espresso">
              MEW <span className="italic">CAFÉ</span>
            </h1>
            <p className="mt-2 font-serif text-xl font-light text-espresso">{site.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-3">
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
          <Card eyebrow="Inside · the memo pillar" title="Every note is someone's little pause." korean="메모 한 장 남겨 주세요">
            Pin a wish, a song or a kind word — or leave one on our{" "}
            <a href="#memo" className="link-underline text-espresso">online memo wall</a>.
          </Card>
        </Chapter>

        {/* 4 — the long table */}
        <Chapter progress={scrollYProgress} range={[0.56, 0.7]}>
          <Card eyebrow="Inside · the long table" title="Warm bulbs, rattan lamps, room for friends." korean="천천히 쉬어 가세요">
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
          <div className="max-w-md rounded-[4px] bg-ivory/85 p-6 shadow-lift backdrop-blur-md md:p-7">
            <p className="eyebrow">Welcome to MEW</p>
            <h2 className="mt-3 font-serif text-4xl font-light leading-tight text-espresso">Stay a while.</h2>
            <p lang="ko" className="mt-1 font-hand text-2xl text-wood">잠시 쉬어 가세요</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <MagneticButton href="#menu">See the full menu <Arrow /></MagneticButton>
              {wa ? (
                <MagneticButton href={wa} external variant="outline">Order on WhatsApp</MagneticButton>
              ) : (
                <MagneticButton href="#visit" variant="outline">Find us</MagneticButton>
              )}
            </div>
          </div>
        </Chapter>

        {/* scroll cue + progress */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
          aria-hidden
        >
          <span className="rounded-full bg-ivory/80 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-espresso">
            Scroll to step inside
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
        <a
          href="#intro"
          className="absolute right-5 top-24 rounded-full bg-ivory/80 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-espresso backdrop-blur transition hover:bg-ivory md:right-10 md:top-28"
        >
          Skip the tour ↓
        </a>
      </div>
    </section>
  );
}
