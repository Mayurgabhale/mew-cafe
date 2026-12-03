"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { navLinks, site } from "@/config/site";
import { cn, whatsappLink } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { useLenis } from "@/components/providers/SmoothScroll";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const lenis = useLenis();
  const order = whatsappLink();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 32);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (open) { lenis?.stop(); document.documentElement.style.overflow = "hidden"; }
    else { lenis?.start(); document.documentElement.style.overflow = ""; }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter,height] duration-700 ease-silk",
          scrolled || open ? "bg-ivory/90 shadow-[0_1px_0_rgba(74,51,42,0.08)] backdrop-blur-md" : "bg-transparent",
        )}
      >
        <nav aria-label="Primary" className={cn("container flex items-center justify-between transition-[height] duration-700 ease-silk", scrolled ? "h-16" : "h-20 md:h-24")}>
          <Link href="/" aria-label={`${site.name} — home`} className="relative z-10">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-9 lg:flex">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className="link-underline text-[0.8rem] font-medium uppercase tracking-[0.16em] text-espresso"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              {order ? (
                <MagneticButton href={order} external className="h-11 px-6">Order Now <Arrow /></MagneticButton>
              ) : (
                <MagneticButton href="/menu" className="h-11 px-6">Order Now <Arrow /></MagneticButton>
              )}
            </div>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative z-10 grid h-11 w-11 place-items-center rounded-full border border-espresso/20 lg:hidden"
            >
              <span className="relative block h-3 w-5">
                <motion.span
                  className="absolute left-0 top-0 block h-px w-5 bg-espresso"
                  animate={open ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.span
                  className="absolute bottom-0 left-0 block h-px bg-espresso"
                  animate={open ? { rotate: -45, y: -5, width: 20 } : { rotate: 0, y: 0, width: 12 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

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
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={l.href}
                      aria-current={isActive(l.href) ? "page" : undefined}
                      className="flex items-baseline justify-between py-4 font-serif text-[2.6rem] font-light leading-none text-espresso"
                    >
                      {l.label}
                      <span className="font-sans text-xs tracking-[0.2em] text-espresso/40">0{i + 1}</span>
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
              {order ? (
                <MagneticButton href={order} external className="w-full">Order on WhatsApp <Arrow /></MagneticButton>
              ) : (
                <MagneticButton href="/menu" className="w-full">Explore the Menu <Arrow /></MagneticButton>
              )}
              <p className="text-center text-sm text-espresso/60">{site.tagline}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
