"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useMemo, type ElementType, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "li" | "p" | "span" | "article" | "figure";
  once?: boolean;
}

/** Fades and lifts content into view once. Static under reduced motion. */
export function Reveal({ children, className, delay = 0, y = 28, as = "div", once = true }: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.1, delay, ease }}
    >
      {children}
    </Comp>
  );
}

const container: Variants = {
  hidden: {},
  show: (c: { stagger: number; delay: number } = { stagger: 0.08, delay: 0 }) => ({
    transition: { staggerChildren: c.stagger, delayChildren: c.delay },
  }),
};
const word: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 1.05, ease } },
};

interface SplitTextProps {
  text: string;
  className?: string;
  as?: ElementType;
  stagger?: number;
  /** Animate on mount instead of on scroll-into-view. */
  immediate?: boolean;
  delay?: number;
}

/** Editorial staggered headline: each word rises from a clipped line. */
export function SplitText({ text, className, as: Tag = "h2", stagger = 0.07, immediate, delay = 0 }: SplitTextProps) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const MotionTag = useMemo(() => motion.create(Tag), [Tag]);
  return (
    <MotionTag
      className={className}
      aria-label={text}
      variants={container}
      custom={{ stagger, delay: immediate ? delay : 0 }}
      initial={reduce ? false : "hidden"}
      {...(immediate
        ? { animate: "show" }
        : { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } })}
    >
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span variants={word} className="inline-block will-change-transform">
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}
