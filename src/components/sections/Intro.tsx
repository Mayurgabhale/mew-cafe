"use client";

import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { Reveal, SplitText } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { HandNote, RattanLamp } from "@/components/decor/Decor";

/** 02 — Brand introduction: editorial statement with offset, parallaxing imagery. */
export function Intro() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yA = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, -60]);
  const yB = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [120, -120]);

  return (
    <section ref={ref} id="intro" className="relative scroll-mt-16 py-28 md:py-44" aria-labelledby="intro-title">
      <div className="container grid items-center gap-16 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-6 lg:col-span-5">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="font-serif text-sm normal-case tracking-normal text-espresso/50">01</span>
              <span className="h-px w-8 bg-espresso/30" aria-hidden />
              Welcome
            </p>
          </Reveal>
          <SplitText
            as="h2"
            text="A slow corner of Seoul, poured in Pune."
            className="mt-6 text-display-lg text-espresso text-balance"
          />
          <Reveal delay={0.15}>
            <p lang="ko" className="mt-4 font-serif text-xl text-espresso/45">잠시 쉬어 가세요 — stay a while.</p>
          </Reveal>
          <Reveal delay={0.25}>
            <div className="mt-10 max-w-md space-y-5 text-[1.05rem] leading-relaxed text-charcoal-soft">
              <p>
                MEW is a small café built around a simple idea: that ten quiet minutes, a good cup and a little
                sunlight can change the shape of a day.
              </p>
              <p>
                We borrow from the neighbourhood cafés of Seoul — their patience, their pale wood and stone, their
                beautifully made drinks — and serve it all with Pune warmth.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.35}>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-espresso/15 pt-8">
              {[
                ["Slow", "bar"],
                ["Stone", "ground matcha"],
                ["Baked", "in-house"],
              ].map(([a, b]) => (
                <div key={a}>
                  <dt className="font-serif text-2xl text-espresso">{a}</dt>
                  <dd className="mt-1 text-xs uppercase tracking-[0.14em] text-espresso/60">{b}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="relative md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7">
          <RattanLamp className="absolute -top-44 left-[18%] z-10 hidden md:flex" cord={110} width={170} />
          <HandNote tone="paper" rotate={-4} className="absolute -right-2 bottom-[-4.5rem] z-20 w-44 text-base md:right-6">
            Today&apos;s pick:<br />injeolmi latte ♡
          </HandNote>
          <motion.div style={{ y: yA }} className="relative ml-auto w-[78%]">
            <SmartImage
              src="/images/story/interior-window.jpg"
              alt="Morning light falling across a pale stone counter at MEW CAFÉ"
              label="interior-window.jpg"
              tone="room"
              sizes="(min-width: 768px) 40vw, 80vw"
              className="aspect-[4/5] rounded-[2px]"
            />
          </motion.div>
          <motion.div style={{ y: yB }} className="absolute -bottom-16 left-0 w-[48%] shadow-lift">
            <SmartImage
              src="/images/story/pour-detail.jpg"
              alt="A barista pouring steamed milk into a ceramic cup"
              label="pour-detail.jpg"
              tone="latte"
              sizes="(min-width: 768px) 24vw, 50vw"
              className="aspect-[3/4] rounded-[2px]"
            />
          </motion.div>
          <p aria-hidden className="absolute -top-10 right-0 font-serif text-sm italic text-espresso/50">
            — the window seat, 9:40 am
          </p>
        </div>
      </div>
    </section>
  );
}
