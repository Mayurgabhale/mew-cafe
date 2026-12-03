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
  { file: "window-seat.jpg", alt: "A two-seat table by tall mesh-glass windows with plants", caption: "the window seat", ratio: "aspect-[3/4]", tone: "room" },
  { file: "rattan-lamps.jpg", alt: "Woven rattan pendant lamps glowing over long wooden tables", caption: "rattan & warm light", ratio: "aspect-[4/5]", tone: "latte" },
  { file: "memo-pillar.jpg", alt: "A wooden pillar covered in colourful handwritten sticky notes", caption: "our memo pillar", ratio: "aspect-square", tone: "citrus" },
  { file: "cup-shelf.jpg", alt: "A wooden cubby shelf filled with mismatched ceramic cups", caption: "cup library", ratio: "aspect-[4/5]", tone: "stone" },
  { file: "edison-bulbs.jpg", alt: "Edison bulbs hanging from exposed wooden beams", caption: "beams & bulbs", ratio: "aspect-[3/4]", tone: "sesame" },
  { file: "linen-table.jpg", alt: "A long wooden table with a linen runner and small vases of yellow flowers", caption: "the long table", ratio: "aspect-square", tone: "cream" },
  { file: "ivy-entrance.jpg", alt: "The café entrance with stone steps, hanging ivy and potted flowers", caption: "come on in", ratio: "aspect-[4/5]", tone: "matcha" },
  { file: "neon-sign.jpg", alt: "A soft pink neon sign on a hand-plastered stone wall", caption: "neon & plaster", ratio: "aspect-[3/4]", tone: "berry" },
  { file: "open-sign.jpg", alt: "A wooden OPEN sign hanging on the door beside a handwritten note", caption: "어서오세요!", ratio: "aspect-[4/5]", tone: "room" },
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
