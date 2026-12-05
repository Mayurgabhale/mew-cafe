"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState, useRef, type KeyboardEvent } from "react";
import { categories, menu, type CategoryId } from "@/data/menu";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useProductDialog } from "@/components/ui/ProductDialog";
import { cn, formatPrice } from "@/lib/utils";
import { BulbString, HandNote } from "@/components/decor/Decor";

/** Full menu with accessible category tabs and animated transitions. */
export function MenuSection({ standalone = false }: { standalone?: boolean }) {
  const [active, setActive] = useState<CategoryId>("coffee");
  const { open } = useProductDialog();
  const tabsRef = useRef<HTMLDivElement>(null);
  const items = useMemo(() => menu.filter((m) => m.category === active), [active]);
  const cat = categories.find((c) => c.id === active)!;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (idx + (e.key === "ArrowRight" ? 1 : -1) + categories.length) % categories.length;
    setActive(categories[next].id);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>("[role='tab']")[next]?.focus();
  };

  return (
    <section id="menu" className={cn("relative scroll-mt-20", standalone ? "pb-32 pt-10" : "py-28 md:pb-40 md:pt-56")} aria-labelledby="menu-title">
      {!standalone && <BulbString count={9} maxDrop={90} className="absolute inset-x-0 top-0 hidden md:flex" />}
      <div className="container">
        {!standalone && (
          <SectionHeading
            index="03"
            eyebrow="The Menu"
            title="Something warm, something cold, something sweet."
            korean="메뉴"
          />
        )}

        <LayoutGroup>
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Menu categories"
            className="-mx-5 mt-14 flex gap-1 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((c, i) => {
              const selected = c.id === active;
              return (
                <button
                  key={c.id}
                  role="tab"
                  id={`tab-${c.id}`}
                  aria-selected={selected}
                  aria-controls="menu-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(c.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cn(
                    "relative shrink-0 rounded-full px-5 py-2.5 text-[0.92rem] font-semibold transition-colors duration-500",
                    selected ? "text-ivory" : "text-espresso/70 hover:text-espresso",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="menu-pill"
                      className="absolute inset-0 rounded-full bg-wood shadow-soft"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span className="relative">{c.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div className="mt-14 grid gap-12 md:grid-cols-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={active + "-intro"}
              className="md:col-span-4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
            >
              <h3 id="menu-title" className="font-serif text-display-md text-espresso">{cat.label}</h3>
              <p lang="ko" className="mt-2 font-serif text-lg text-espresso/45">{cat.korean}</p>
              <p className="mt-5 max-w-xs text-charcoal-soft">{cat.blurb}</p>
              <HandNote tone="yellow" rotate={-3} className="mt-10 max-w-[15rem]">
                Prices coming soon!<br />Tell us about any allergies — we&apos;re happy to help ♡
              </HandNote>
            </motion.div>
          </AnimatePresence>

          <div
            id="menu-panel"
            role="tabpanel"
            aria-labelledby={`tab-${active}`}
            className="relative rounded-[3px] border-[10px] border-wood bg-[#FBF8F2] p-5 shadow-lift md:col-span-8 md:p-9"
            style={{ borderImage: "linear-gradient(160deg,#A87550,#7A5133) 1" }}
          >
            <p aria-hidden className="mb-4 flex items-baseline justify-between font-hand text-2xl text-wood-dark">
              <span>오늘의 메뉴 · today&apos;s menu</span>
              <span className="text-base text-wood">♡ MEW</span>
            </p>
            <AnimatePresence mode="wait">
              <motion.ul
                key={active}
                initial="hidden"
                animate="show"
                exit="exit"
                variants={{ show: { transition: { staggerChildren: 0.05 } }, exit: { opacity: 0, transition: { duration: 0.25 } } }}
                className="divide-y divide-espresso/10 border-y border-espresso/10"
              >
                {items.map((item) => (
                  <motion.li
                    key={item.slug}
                    variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}
                  >
                    <button
                      type="button"
                      onClick={() => open(item)}
                      aria-haspopup="dialog"
                      className="group grid w-full grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 py-6 text-left transition-colors duration-500 hover:bg-oat/30 md:px-4"
                      aria-label={`${item.name}, view details`}
                    >
                      <span className="flex flex-wrap items-baseline gap-x-3">
                        <motion.span
                          layoutId={`dish-${item.slug}`}
                          layout="position"
                          className="font-serif text-[1.45rem] text-espresso"
                        >
                          {item.name}
                        </motion.span>
                        {item.korean && <span lang="ko" className="text-sm text-espresso/45">{item.korean}</span>}
                        {item.signature && (
                          <span className="rounded-full bg-sage/25 px-2 py-0.5 text-xs font-semibold text-sage-ink">
                            Signature
                          </span>
                        )}
                      </span>
                      <span className="whitespace-nowrap text-xs text-espresso/60">{formatPrice(item.price)}</span>
                      <span className="col-span-2 max-w-xl text-sm leading-relaxed text-charcoal-soft">
                        {item.description}
                        {item.serve && <span className="ml-2 text-espresso/50">· {item.serve}</span>}
                      </span>
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
