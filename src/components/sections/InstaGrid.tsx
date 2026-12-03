"use client";

import { motion } from "framer-motion";
import { site } from "@/config/site";
import { SmartImage, type Tone } from "@/components/ui/SmartImage";
import { Reveal } from "@/components/ui/Reveal";
import { Placeholder } from "@/components/ui/Logo";

/** INSTAGRAM TILES — put images at /public/images/instagram/ig-1.jpg … ig-6.jpg (square). */
const tiles: { tone: Tone; alt: string }[] = [
  { tone: "latte", alt: "Latte art on the stone counter" },
  { tone: "matcha", alt: "Matcha cloud from above" },
  { tone: "room", alt: "Afternoon light in the café" },
  { tone: "berry", alt: "Strawberry milk on a windowsill" },
  { tone: "sesame", alt: "Croffle and black sesame latte" },
  { tone: "cream", alt: "Ceramic cups on an oak shelf" },
];

function InstaIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** 09 — Instagram-inspired grid linking to the café's profile. */
export function InstaGrid() {
  const href = site.instagram.url;
  return (
    <section className="py-24 md:py-32" aria-labelledby="insta-title">
      <div className="container">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="font-serif text-sm normal-case tracking-normal text-espresso/50">09</span>
              <span className="h-px w-8 bg-espresso/30" aria-hidden />
              On Instagram
            </p>
            <h2 id="insta-title" className="mt-5 font-serif text-display-md text-espresso">
              {site.instagram.handle ?? "Little moments, daily."}
            </h2>
            {!site.instagram.handle && <div className="mt-3"><Placeholder>Instagram handle</Placeholder></div>}
          </Reveal>
          {href && (
            <Reveal delay={0.1}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex items-center gap-2 text-sm uppercase tracking-[0.14em] text-espresso">
                <InstaIcon className="h-4 w-4" /> Follow along
              </a>
            </Reveal>
          )}
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-6">
          {tiles.map((t, i) => {
            const inner = (
              <div className="group relative overflow-hidden">
                <SmartImage
                  src={`/images/instagram/ig-${i + 1}.jpg`}
                  alt={t.alt}
                  tone={t.tone}
                  sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                  className="aspect-square"
                  imgClassName="group-hover:scale-[1.07]"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-espresso/0 text-ivory opacity-0 transition-all duration-500 group-hover:bg-espresso/35 group-hover:opacity-100">
                  <InstaIcon className="h-6 w-6" />
                </span>
              </div>
            );
            return (
              <motion.li
                key={i}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: i * 0.06 }}
              >
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${t.alt} — open Instagram`} data-cursor="view">{inner}</a>
                ) : inner}
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
