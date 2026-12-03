"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage, type Tone } from "@/components/ui/SmartImage";

/**
 * GALLERY CONTENT — drop images into /public/images/gallery/ with these names.
 * Captions and alt text are editable starter copy.
 */
const shots: { file: string; alt: string; caption: string; ratio: string; tone: Tone }[] = [
  { file: "window-seat.jpg", alt: "Round tables and a potted tree by a sunny window", caption: "the window seat", ratio: "aspect-[3/4]", tone: "room" },
  { file: "rattan-lamps.jpg", alt: "A warmly lit café with hanging plants and wooden furniture", caption: "plants & warm light", ratio: "aspect-[4/5]", tone: "latte" },
  { file: "memo-pillar.jpg", alt: "High stools at a window bar surrounded by green plants", caption: "the window bar", ratio: "aspect-square", tone: "citrus" },
  { file: "cup-shelf.jpg", alt: "A wooden café counter in soft ambient light", caption: "the counter", ratio: "aspect-[4/5]", tone: "stone" },
  { file: "edison-bulbs.jpg", alt: "A café interior in warm evening light", caption: "evening glow", ratio: "aspect-[3/4]", tone: "sesame" },
  { file: "linen-table.jpg", alt: "Two lattes and white flowers on a wooden table", caption: "lattes & flowers", ratio: "aspect-square", tone: "cream" },
  { file: "ivy-entrance.jpg", alt: "A corner with brick walls, wood and lush houseplants", caption: "brick & greenery", ratio: "aspect-[4/5]", tone: "matcha" },
  { file: "neon-sign.jpg", alt: "A calm café corner with green decor and natural light", caption: "a quiet corner", ratio: "aspect-[3/4]", tone: "berry" },
  { file: "open-sign.jpg", alt: "Wooden chairs, a large mirror and green plants in a café", caption: "come on in", ratio: "aspect-[4/5]", tone: "room" },
];

function Column({ items, y, offset }: { items: typeof shots; y: MotionValue<number>; offset?: string }) {
  return (
    <motion.ul style={{ y }} className={`flex flex-col gap-6 md:gap-8 ${offset ?? ""}`}>
      {items.map((s) => (
        <li key={s.file}>
          <figure className="group" data-cursor="view">
            <div className="overflow-hidden rounded-[2px]">
              <SmartImage
                src={`/images/gallery/${s.file}`}
                alt={s.alt}
                label={`gallery/${s.file}`}
                tone={s.tone}
                sizes="(min-width: 768px) 33vw, 50vw"
                className={s.ratio}
                imgClassName="group-hover:scale-[1.05]"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between font-hand text-xl text-espresso/80">
              <span>{s.caption}</span>
              <span className="h-px w-6 bg-espresso/25 transition-all duration-700 ease-silk group-hover:w-12" aria-hidden />
            </figcaption>
          </figure>
        </li>
      ))}
    </motion.ul>
  );
}

/** 06 — Atmosphere gallery: staggered columns drifting at different speeds. */
export function Gallery({ standalone = false }: { standalone?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -40]);
  const y2 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [140, -140]);
  const y3 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [80, -80]);

  return (
    <section ref={ref} id="gallery" className={standalone ? "pb-40 pt-10" : "overflow-hidden py-28 md:py-44"} aria-labelledby="gallery-title">
      <div className="container">
        {!standalone && (
          <div className="mb-16 md:mb-24">
            <SectionHeading
              index="05"
              eyebrow="Atmosphere"
              title="Pale stone, warm wood, and a lot of light."
              korean="분위기"
            />
          </div>
        )}
        <h2 id="gallery-title" className="sr-only">Gallery</h2>

        {/* md+: three parallax columns */}
        <div className="hidden grid-cols-3 gap-8 md:grid">
          <Column items={shots.filter((_, i) => i % 3 === 0)} y={y1} />
          <Column items={shots.filter((_, i) => i % 3 === 1)} y={y2} offset="mt-24" />
          <Column items={shots.filter((_, i) => i % 3 === 2)} y={y3} offset="mt-10" />
        </div>
        {/* mobile: two calm columns */}
        <div className="grid grid-cols-2 gap-4 md:hidden">
          <Column items={shots.filter((_, i) => i % 2 === 0)} y={y1} />
          <Column items={shots.filter((_, i) => i % 2 === 1)} y={y1} offset="mt-12" />
        </div>
      </div>
    </section>
  );
}
