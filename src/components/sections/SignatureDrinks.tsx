"use client";

import { motion } from "framer-motion";
import { signatureItems, itemImage } from "@/data/menu";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { TiltCard } from "@/components/ui/TiltCard";
import { useProductDialog } from "@/components/ui/ProductDialog";
import { formatPrice } from "@/lib/utils";
import { HandNote } from "@/components/decor/Decor";

/** 03 — Signature drinks: tilt cards that open the product detail sheet. */
export function SignatureDrinks() {
  const { open } = useProductDialog();
  const items = signatureItems.filter((i) => i.category !== "desserts").slice(0, 4);

  return (
    <section className="relative bg-oat/45 py-28 md:py-40" aria-labelledby="signatures">
      <div className="container">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading index="02" eyebrow="Signatures" title="Made slowly. Remembered fondly." korean="시그니처" />
          <HandNote tone="pink" rotate={3} className="max-w-[16rem] self-start md:self-end">
            Staff picks ♡ tap a cup for tasting notes &amp; to order
          </HandNote>
        </div>

        <ul className="mt-16 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
          {items.map((item, i) => (
            <motion.li
              key={item.slug}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1.1, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={i % 2 === 1 ? "lg:mt-16" : ""}
            >
              <button
                type="button"
                onClick={() => open(item)}
                className="group block w-full text-left"
                data-cursor="view"
                aria-label={`${item.name} — view details`}
              >
                <TiltCard className="rounded-[2px]">
                  <div className="overflow-hidden rounded-[2px] bg-[#FBF8F2] p-2.5 pb-3 shadow-soft">
                    <SmartImage
                      src={itemImage(item)}
                      alt={`${item.name}, a signature drink at MEW CAFÉ`}
                      label={`drinks/${item.slug}.jpg`}
                      tone={item.tone}
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="aspect-[4/5]"
                      imgClassName="group-hover:scale-[1.04]"
                    />
                  </div>
                </TiltCard>
                <div className="mt-6 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-2xl text-espresso">
                      <span className="link-underline">{item.name}</span>
                    </h3>
                    {item.korean && <p lang="ko" className="mt-1 text-sm text-espresso/50">{item.korean}</p>}
                  </div>
                  <span className="mt-1.5 whitespace-nowrap text-xs uppercase tracking-[0.14em] text-espresso/60">
                    {formatPrice(item.price)}
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-charcoal-soft">{item.description}</p>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
