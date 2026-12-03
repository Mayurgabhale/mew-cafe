"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import manifest from "@/data/image-manifest.json";
import { stockFor } from "@/data/photos";

const available = new Set<string>(manifest as string[]);
/** True when the photo exists in /public (see scripts/scan-images.mjs). */
export const hasImage = (src: string) => available.has(src);

export type Tone = "latte" | "matcha" | "berry" | "sesame" | "citrus" | "cream" | "room" | "stone";

const tones: Record<Tone, [string, string, string]> = {
  // [light, mid, shadow] — all derived from the brand palette.
  latte: ["#EFE4D4", "#C9A98D", "#6B5045"],
  matcha: ["#EEEADB", "#B7B693", "#6F7254"],
  berry: ["#F3E6DF", "#D8B3A8", "#8A5E55"],
  sesame: ["#ECE3D6", "#B8A592", "#4D4842"],
  citrus: ["#F5EEDC", "#DCC9A1", "#8B7351"],
  cream: ["#F5F0E8", "#E1D3C0", "#9C8572"],
  room: ["#EFE7DB", "#CDBBA4", "#5A4338"],
  stone: ["#F1EBE2", "#D6C4AD", "#7D6A5B"],
};

/**
 * Art-directed stand-in for photography that hasn't been supplied yet.
 * Window-light falloff + soft vignette in palette tones, with a quiet label
 * naming the file to replace. Not a stock image, not a gradient blob.
 */
export function PhotoPlaceholder({ label, tone = "latte", className }: { label?: string; tone?: Tone; className?: string }) {
  const [a, b, c] = tones[tone];
  return (
    <div
      className={cn("absolute inset-0", className)}
      style={{
        background: `
          linear-gradient(115deg, transparent 38%, ${a}cc 39%, ${a}cc 47%, transparent 48%, transparent 52%, ${a}99 53%, ${a}99 60%, transparent 61%),
          radial-gradient(120% 90% at 28% 18%, ${a} 0%, ${b} 55%, ${c} 130%)`,
      }}
    >
      <div className="absolute inset-0" style={{ boxShadow: `inset 0 0 120px ${c}55` }} />
      <div
        className="absolute bottom-[14%] left-1/2 h-[9%] w-[46%] -translate-x-1/2 rounded-[50%] blur-xl"
        style={{ background: `${c}55` }}
      />
      {label && (
        <span className="absolute bottom-3 left-3 rounded-full bg-ivory/70 px-2.5 py-1 font-sans text-[0.62rem] uppercase tracking-[0.16em] text-espresso/70 backdrop-blur-sm">
          Photo · {label}
        </span>
      )}
    </div>
  );
}

interface SmartImageProps {
  src: string;
  alt: string;
  label?: string;
  tone?: Tone;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
}

/** next/image with lazy-loading and an elegant placeholder if the file is missing. */
export function SmartImage({ src, alt, label, tone = "latte", className, imgClassName, sizes = "100vw", priority }: SmartImageProps) {
  // Your own photo first, then a stand-in stock photo, else the placeholder.
  const resolved = hasImage(src) ? src : stockFor(src);
  const remote = !!resolved && resolved.startsWith("http");
  const [failed, setFailed] = useState(!resolved);
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-oat", className)}>
      {(failed || !loaded) && <PhotoPlaceholder label={failed ? label ?? src.split("/").pop() : undefined} tone={tone} />}
      {!failed && (
        <Image
          src={resolved!}
          alt={alt}
          fill
          unoptimized={remote}
          sizes={sizes}
          priority={priority}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "object-cover text-transparent transition-[opacity,transform] duration-[1.2s] ease-silk",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
