"use client";

import { AnimatePresence, motion, useDragControls, type PanInfo } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { categories, itemImage, type MenuItem } from "@/data/menu";
import { formatPrice, whatsappLink } from "@/lib/utils";
import { SmartImage } from "./SmartImage";
import { MagneticButton, Arrow } from "./MagneticButton";
import { useLenis } from "@/components/providers/SmoothScroll";

interface Ctx { open: (item: MenuItem) => void }
const DialogContext = createContext<Ctx>({ open: () => {} });
export const useProductDialog = () => useContext(DialogContext);

export function ProductDialogProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<MenuItem | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const drag = useDragControls();

  const open = useCallback((i: MenuItem) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setItem(i);
  }, []);
  const close = useCallback(() => setItem(null), []);

  useEffect(() => {
    if (!item) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus?.();
    };
  }, [item, close, lenis]);

  // phones: pull the sheet down past ~a third of a thumb-length (or flick it) to close
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) close();
  };

  const wa = item ? whatsappLink(`Hi MEW CAFÉ! I'd like to order: ${item.name}.`) : null;
  const category = item ? categories.find((c) => c.id === item.category) : null;

  return (
    <DialogContext.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {item && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <button aria-label="Close details" className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px]" onClick={close} />
            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-title"
              data-lenis-prevent
              className="relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-t-[28px] bg-ivory shadow-lift md:grid-cols-[1.05fr_1fr] md:overflow-hidden md:rounded-[28px]"
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              drag="y"
              dragControls={drag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={onDragEnd}
            >
              {/* grab handle — only on the phone bottom sheet */}
              <div
                onPointerDown={(e) => drag.start(e)}
                className="sticky top-0 z-20 -mb-6 flex h-6 cursor-grab touch-none justify-center pt-2.5 active:cursor-grabbing md:hidden"
                aria-hidden
              >
                <span className="h-1 w-10 rounded-full bg-espresso/25" />
              </div>
              <SmartImage
                src={itemImage(item)}
                alt={`${item.name} at MEW CAFÉ`}
                tone={item.tone}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[4/3] md:aspect-auto md:min-h-[560px]"
              />
              <div className="flex flex-col p-7 md:p-12">
                <div className="flex items-start justify-between gap-6">
                  <p className="eyebrow">{category?.label}{item.serve ? `, ${item.serve}` : ""}</p>
                  <button
                    data-autofocus
                    onClick={close}
                    className="-mr-2 -mt-2 grid h-10 w-10 place-items-center rounded-full text-espresso transition hover:bg-espresso/5"
                    aria-label="Close"
                  >
                    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden><path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
                  </button>
                </div>
                {/* shares a layoutId with the dish name in the menu, so the name travels into the card */}
                <motion.h3
                  id="product-title"
                  layoutId={`dish-${item.slug}`}
                  layout="position"
                  className="mt-6 text-display-md text-espresso"
                >
                  {item.name}
                </motion.h3>
                {item.korean && <p lang="ko" className="mt-2 font-serif text-lg text-espresso/60">{item.korean}</p>}
                <p className="mt-6 max-w-md text-[1.02rem] leading-relaxed text-charcoal-soft">{item.description}</p>

                {item.notes && (
                  <ul className="mt-7 flex flex-wrap gap-2" aria-label="Tasting notes">
                    {item.notes.map((n) => (
                      <li key={n} className="rounded-full border border-espresso/15 px-3.5 py-1.5 text-xs text-espresso">{n}</li>
                    ))}
                  </ul>
                )}
                {item.tags && (
                  <p className="mt-5 text-xs text-sage-ink">{item.tags.join(", ")}</p>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-5 border-t border-espresso/10 pt-7">
                  <span className="font-serif text-2xl text-espresso">{formatPrice(item.price)}</span>
                  {wa ? (
                    <MagneticButton href={wa} external>Order on WhatsApp <Arrow /></MagneticButton>
                  ) : (
                    <span className="placeholder-chip" title="Set NEXT_PUBLIC_WHATSAPP_NUMBER">WhatsApp ordering — add number</span>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DialogContext.Provider>
  );
}
