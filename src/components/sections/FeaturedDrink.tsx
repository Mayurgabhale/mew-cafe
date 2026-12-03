"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { featuredItem, itemImage } from "@/data/menu";
import { useCan3D, useInView, useNearViewport } from "@/hooks/useCan3D";
import { Reveal, SplitText } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { useProductDialog } from "@/components/ui/ProductDialog";
import { whatsappLink } from "@/lib/utils";

const ShowcaseScene = dynamic(() => import("@/components/three/ShowcaseScene"), { ssr: false, loading: () => null });

/** 05 — Featured signature drink with an interactive 3D product showcase. */
export function FeaturedDrink() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const can3D = useCan3D();
  const near = useNearViewport(stage, "400px");
  const inView = useInView(stage);
  const [hint, setHint] = useState(true);
  const { open } = useProductDialog();
  const item = featuredItem;
  const wa = whatsappLink(`Hi MEW CAFÉ! I'd like to order a ${item.name}.`);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bigY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["20%", "-20%"]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#E9E6D8] py-28 md:py-40" aria-labelledby="featured-title">
      {/* oversized Korean watermark */}
      <motion.p
        aria-hidden
        lang="ko"
        style={{ y: bigY }}
        className="pointer-events-none absolute -right-10 top-10 select-none font-serif text-[clamp(8rem,24vw,22rem)] leading-none text-sage/20"
      >
        말차
      </motion.p>

      <div className="container relative grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="font-serif text-sm normal-case tracking-normal text-espresso/50">04</span>
              <span className="h-px w-8 bg-espresso/30" aria-hidden />
              This season
            </p>
          </Reveal>
          <SplitText as="h2" text={item.name} className="mt-6 text-display-lg text-espresso" />
          {item.korean && (
            <Reveal delay={0.1}><p lang="ko" className="mt-3 font-serif text-xl text-espresso/50">{item.korean}</p></Reveal>
          )}
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-md text-[1.05rem] leading-relaxed text-charcoal-soft">{item.description}</p>
          </Reveal>
          {item.notes && (
            <Reveal delay={0.3}>
              <dl className="mt-10 grid max-w-md grid-cols-3 border-y border-espresso/15">
                {item.notes.map((n, i) => (
                  <div key={n} className={i > 0 ? "border-l border-espresso/15 py-5 pl-4" : "py-5"}>
                    <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-espresso/50">Note 0{i + 1}</dt>
                    <dd className="mt-1.5 font-serif text-lg text-espresso">{n}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
          <Reveal delay={0.4}>
            <div className="mt-10 flex flex-wrap gap-3">
              {wa ? (
                <MagneticButton href={wa} external>Order on WhatsApp <Arrow /></MagneticButton>
              ) : (
                <MagneticButton href="/visit">Visit to try it <Arrow /></MagneticButton>
              )}
              <MagneticButton variant="outline" onClick={() => open(item)}>Details</MagneticButton>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <div
            ref={stage}
            className="relative mx-auto aspect-square w-full max-w-[640px]"
            onPointerDown={() => setHint(false)}
          >
            {can3D && near ? (
              <>
                <ShowcaseScene active={inView} />
                {hint && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ivory/80 px-4 py-2 text-[0.66rem] uppercase tracking-[0.18em] text-espresso/70"
                  >
                    Drag to turn the cup
                  </motion.p>
                )}
              </>
            ) : (
              <motion.div
                className="absolute inset-[8%]"
                animate={reduce ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                <SmartImage
                  src={itemImage(item)}
                  alt={`${item.name} — MEW CAFÉ's featured drink`}
                  label={`drinks/${item.slug}.jpg`}
                  tone="matcha"
                  sizes="(min-width: 1024px) 45vw, 90vw"
                  className="h-full w-full rounded-full shadow-lift"
                />
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
