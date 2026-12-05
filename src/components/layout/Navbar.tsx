"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useEffect, useState } from "react";
import { navLinks, site } from "@/config/site";
import { cn, whatsappLink } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { useLenis } from "@/components/providers/SmoothScroll";

const silk = [0.22, 1, 0.36, 1] as const;

export function Navbar() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const lenis = useLenis();
  const order = whatsappLink();

  // Scroll position drives three things: the solid background, the
  // hide-while-reading behaviour, and the progress line along the bottom edge.
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 });

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 32);
    // step aside while scrolling down; come back the moment you scroll up
    if (y > 240 && y - prev > 6) setHidden(true);
    else if (prev - y > 6 || y < 240) setHidden(false);
  });

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (open) { lenis?.stop(); document.documentElement.style.overflow = "hidden"; }
    else { lenis?.start(); document.documentElement.style.overflow = ""; }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const current = navLinks.find((l) => isActive(l.href))?.href ?? null;
  // the soft pill follows the pointer, then settles back on the current page
  const marker = hovered ?? current;

  return (
    <>
      <motion.header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-700 ease-silk",
          scrolled || open
            ? "border-b border-white/40 bg-[rgba(252,246,238,0.72)] shadow-[0_10px_30px_-18px_rgba(48,28,16,0.5)] backdrop-blur-xl backdrop-saturate-150"
            : "bg-transparent",
        )}
        animate={{ y: hidden && !open && !reduce ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: silk }}
        // keyboard users always get the header back
        onFocusCapture={() => setHidden(false)}
      >
        <nav aria-label="Primary" className={cn("container flex items-center justify-between transition-[height] duration-700 ease-silk", scrolled ? "h-16" : "h-20 md:h-24")}>
          <Link href="/" aria-label={`${site.name} home`} className="relative z-10">
            <Logo />
          </Link>

          {/* links sit on one frosted-glass rail rather than floating over the scene */}
          <ul
            className={cn(
              "hidden items-center gap-0.5 rounded-full p-1 transition-[background-color,box-shadow,border-color] duration-500 lg:flex",
              scrolled ? "border border-transparent" : "glass-chip",
            )}
            onMouseLeave={() => setHovered(null)}
          >
            {navLinks.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href} className="relative">
                  {marker === l.href && (
                    <motion.span
                      layoutId="nav-marker"
                      aria-hidden
                      className={cn("absolute inset-0 rounded-full", active && !hovered ? "bg-white/80 shadow-[0_2px_10px_-4px_rgba(48,28,16,0.35)]" : "bg-white/45")}
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHovered(l.href)}
                    onFocus={() => setHovered(l.href)}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      "relative flex min-h-10 items-center rounded-full px-4 text-[0.95rem] transition-colors duration-300",
                      active ? "font-semibold text-espresso" : "font-medium text-espresso/75 hover:text-espresso",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <MagneticButton href={order ?? "/menu"} external={!!order} className="h-11 px-6">
                Order now <Arrow />
              </MagneticButton>
            </div>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="glass-chip relative z-10 grid h-12 w-12 place-items-center rounded-full lg:hidden"
            >
              <span className="relative block h-3 w-5">
                <motion.span
                  className="absolute left-0 top-0 block h-px w-5 bg-espresso"
                  animate={open ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.5, ease: silk }}
                />
                <motion.span
                  className="absolute bottom-0 left-0 block h-px bg-espresso"
                  animate={open ? { rotate: -45, y: -5, width: 20 } : { rotate: 0, y: 0, width: 12 }}
                  transition={{ duration: 0.5, ease: silk }}
                />
              </span>
            </button>
          </div>
        </nav>

        {/* how far down the page you are — a thin line in café wood */}
        <motion.div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-wood"
          style={{ scaleX: progress, opacity: scrolled ? 0.85 : 0 }}
        />
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col bg-ivory px-6 pb-10 pt-28 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((l, i) => (
                <li key={l.href} className="overflow-hidden border-b border-espresso/10">
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease: silk }}
                  >
                    <Link
                      href={l.href}
                      aria-current={isActive(l.href) ? "page" : undefined}
                      className="flex items-baseline justify-between py-4 font-serif text-[2.6rem] font-light leading-none text-espresso"
                    >
                      {l.label}
                      <span lang="ko" aria-hidden className="font-serif text-base text-espresso/40">{l.korean}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.div
              className="mt-auto flex flex-col gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <MagneticButton href={order ?? "/menu"} external={!!order} className="w-full">
                {order ? "Order on WhatsApp" : "See the menu"} <Arrow />
              </MagneticButton>
              <p className="text-center text-sm text-espresso/60">{site.tagline}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
