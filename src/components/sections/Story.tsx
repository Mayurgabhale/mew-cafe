"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Reveal, SplitText } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { Ivy, NeonSign, HandNote } from "@/components/decor/Decor";

/**
 * STORY COPY — written as warm, editorial starter text. It describes a
 * philosophy rather than claiming facts (founders, dates, awards); replace
 * with your real story. ✏️ EDITABLE PLACEHOLDER
 */
const principles = [
  { k: "느림", t: "Slowness", d: "Every drink is made by hand, one at a time. We'd rather you wait a minute than drink something rushed." },
  { k: "따뜻함", t: "Warmth", d: "Soft light, soft music, soft chairs. A room that asks nothing of you but to stay a little longer." },
  { k: "정성", t: "Care", d: "Good milk, honest ingredients, cups we chose one by one. The small things are the whole thing." },
];

export function Story({ standalone = false }: { standalone?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.15, 1]);

  return (
    <section ref={ref} id="story" className={standalone ? "pb-32 pt-6" : "bg-ivory-deep py-28 md:py-44"} aria-labelledby="story-title">
      <div className="container">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative surface-brick p-5 pb-24 shadow-lift sm:p-8 sm:pb-28 lg:sticky lg:top-28">
              <Ivy className="pointer-events-none absolute -top-1 left-0 z-10 w-3/4" />
              <div className="overflow-hidden rounded-[2px]">
              <motion.div style={{ scale: imgScale }}>
                <SmartImage
                  src="/images/story/founder-hands.jpg"
                  alt="Hands cradling a warm ceramic cup"
                  label="story/founder-hands.jpg"
                  tone="latte"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="aspect-[4/5]"
                />
              </motion.div>
              </div>
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2">
                <NeonSign tone="honey" sub={<span lang="ko">작은 쉼표</span>}>a little pause</NeonSign>
              </div>
              <HandNote tone="paper" rotate={4} className="absolute -right-3 top-10 hidden w-40 text-base sm:block">
                est. Pune<br />with love &amp; matcha
              </HandNote>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {!standalone && (
              <Reveal>
                <p className="eyebrow flex items-center gap-3">
                  <span className="font-serif text-sm normal-case tracking-normal text-espresso/50">07</span>
                  <span className="h-px w-8 bg-espresso/30" aria-hidden />
                  Our Story
                </p>
              </Reveal>
            )}
            <SplitText
              as="h2"
              text="It started with a small pause."
              className="mt-6 text-display-lg text-espresso text-balance"
            />
            <div className="mt-12 space-y-6 text-[1.08rem] leading-[1.8] text-charcoal-soft">
              <Reveal>
                <p>
                  <span className="float-left mr-3 mt-1 font-serif text-[4.2rem] leading-[0.8] text-espresso">W</span>
                  e fell for the little cafés of Seoul — the ones tucked up a flight of stairs or down a quiet lane,
                  where the coffee is careful, the cakes are small and nobody hurries you out. They felt less like
                  shops and more like a deep breath.
                </p>
              </Reveal>
              <Reveal>
                <p>
                  MEW is our way of bringing that feeling home to Pune. A room of pale stone and warm oak. A menu
                  that moves between a proper flat white and a roasted-soybean latte. A window seat for reading,
                  and a long table for friends.
                </p>
              </Reveal>
              <Reveal>
                <blockquote className="my-12 border-l border-espresso/30 pl-8 font-serif text-3xl font-light italic leading-snug text-espresso">
                  &ldquo;A café should feel like the quiet half of your day.&rdquo;
                </blockquote>
              </Reveal>
              <Reveal>
                <p>
                  And the name? Partly the small, contented sound a cat makes when it finds a patch of sun. Partly a
                  reminder to ourselves: keep it soft, keep it simple, keep it kind.
                </p>
              </Reveal>
            </div>

            <ul className="mt-16 grid gap-10 border-t border-espresso/15 pt-12 sm:grid-cols-3 sm:gap-8">
              {principles.map((p, i) => (
                <Reveal as="li" key={p.t} delay={i * 0.1}>
                  <p lang="ko" className="font-serif text-sm text-espresso/45">{p.k}</p>
                  <h3 className="mt-2 font-serif text-2xl text-espresso">{p.t}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-soft">{p.d}</p>
                </Reveal>
              ))}
            </ul>

            {!standalone && (
              <Reveal delay={0.2}>
                <div className="mt-14">
                  <MagneticButton href="/story" variant="outline">Read the full story <Arrow /></MagneticButton>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
