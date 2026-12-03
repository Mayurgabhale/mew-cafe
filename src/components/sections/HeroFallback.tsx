"use client";

import Image from "next/image";
import { useState } from "react";
import { hasImage } from "@/components/ui/SmartImage";
import { stockFor } from "@/data/photos";

/**
 * Static hero still for phones, low-power devices and reduced motion.
 * Uses /images/hero-still.jpg when supplied (a photograph of the café, or a
 * screenshot of the 3D scene); otherwise a vector still life in brand tones:
 * wooden table, linen runner, Edison bulbs, a rattan pendant and the cup.
 */
export function HeroFallback() {
  const heroSrc = hasImage("/images/hero-still.jpg") ? "/images/hero-still.jpg" : stockFor("/images/hero-still.jpg");
  const [photo, setPhoto] = useState(!!heroSrc);
  const bulbs = [
    { x: 90, y: 150, l: 150 }, { x: 250, y: 90, l: 90 }, { x: 430, y: 170, l: 170 },
    { x: 860, y: 120, l: 120 }, { x: 960, y: 200, l: 200 },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#E6D5BE]" aria-hidden>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="hf-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#EDE2D2" />
            <stop offset="1" stopColor="#DFCFB8" />
          </linearGradient>
          <pattern id="hf-diamond" width="90" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0h90M0 0v90" stroke="#A8927A" strokeOpacity="0.18" strokeWidth="2" />
          </pattern>
          <linearGradient id="hf-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#A87550" />
            <stop offset="1" stopColor="#7A5133" />
          </linearGradient>
          <linearGradient id="hf-cup" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FBF7F1" />
            <stop offset="0.35" stopColor="#F3ECE1" />
            <stop offset="0.8" stopColor="#D9CCBA" />
            <stop offset="1" stopColor="#C2B29E" />
          </linearGradient>
          <radialGradient id="hf-coffee" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#9C6A47" />
            <stop offset="0.8" stopColor="#6B4430" />
            <stop offset="1" stopColor="#4A2E20" />
          </radialGradient>
          <radialGradient id="hf-bloom">
            <stop offset="0" stopColor="#FFE6B8" stopOpacity="0.9" />
            <stop offset="0.3" stopColor="#FFC27A" stopOpacity="0.35" />
            <stop offset="1" stopColor="#FFC27A" stopOpacity="0" />
          </radialGradient>
          <pattern id="hf-rattan" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#C9995E" />
            <path d="M0 5h10M5 0v10" stroke="#8B5E3C" strokeWidth="2" />
          </pattern>
          <filter id="hf-blur"><feGaussianBlur stdDeviation="14" /></filter>
          <filter id="hf-blur-sm"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>

        <rect width="1000" height="1000" fill="url(#hf-wall)" />
        <rect width="1000" height="640" fill="url(#hf-diamond)" />
        {/* exposed beam */}
        <rect y="0" width="1000" height="34" fill="#6E4A30" />
        <rect y="34" width="1000" height="6" fill="#4A2E1C" opacity="0.5" />

        {/* window light */}
        <g opacity="0.5" filter="url(#hf-blur)">
          <polygon points="80,80 360,80 300,540 20,540" fill="#FFF4E2" />
        </g>

        {/* Edison bulbs */}
        {bulbs.map((b) => (
          <g key={b.x}>
            <line x1={b.x} y1="40" x2={b.x} y2={b.y} stroke="#2A221D" strokeWidth="1.5" />
            <circle cx={b.x} cy={b.y + 22} r="70" fill="url(#hf-bloom)" />
            <rect x={b.x - 5} y={b.y} width="10" height="9" fill="#3A2A1F" />
            <ellipse cx={b.x} cy={b.y + 24} rx="12" ry="16" fill="#FFE2AE" />
          </g>
        ))}

        {/* rattan pendant */}
        <line x1="640" y1="40" x2="640" y2="250" stroke="#2A221D" strokeWidth="1.5" />
        <path d="M640 250c-70 0-118 50-122 112h244c-4-62-52-112-122-112z" fill="url(#hf-rattan)" />
        <ellipse cx="640" cy="362" rx="122" ry="8" fill="#FFE2AE" />
        <ellipse cx="640" cy="470" rx="230" ry="130" fill="url(#hf-bloom)" opacity="0.6" />

        {/* wooden table + linen runner */}
        <rect x="-20" y="640" width="1040" height="400" fill="url(#hf-wood)" />
        {[700, 770, 850, 940].map((y) => (
          <line key={y} x1="0" y1={y} x2="1000" y2={y + 6} stroke="#4A2E1C" strokeOpacity="0.25" strokeWidth="2" />
        ))}
        <polygon points="560,640 720,640 800,1000 480,1000" fill="#F5EFE5" />
        <polygon points="572,640 578,640 500,1000 492,1000" fill="#C9B79F" opacity="0.5" />

        {/* leaf shadows */}
        <g filter="url(#hf-blur-sm)" opacity="0.2" fill="#3A2418">
          <ellipse cx="300" cy="760" rx="38" ry="12" transform="rotate(-20 300 760)" />
          <ellipse cx="350" cy="790" rx="30" ry="10" transform="rotate(25 350 790)" />
          <ellipse cx="250" cy="805" rx="34" ry="11" transform="rotate(10 250 805)" />
        </g>

        {/* bud vase with yellow flowers */}
        <rect x="430" y="640" width="26" height="54" rx="8" fill="#E8EEE4" opacity="0.7" />
        <path d="M443 640 438 600M443 640 452 594M443 640 446 606" stroke="#5E7F4A" strokeWidth="2" />
        <circle cx="438" cy="598" r="9" fill="#F6C744" />
        <circle cx="453" cy="592" r="8" fill="#F6C744" />
        <circle cx="446" cy="606" r="7" fill="#F1B92E" />

        {/* saucer */}
        <ellipse cx="640" cy="742" rx="250" ry="62" fill="#3A2418" opacity="0.22" filter="url(#hf-blur-sm)" />
        <ellipse cx="630" cy="728" rx="240" ry="58" fill="#E8DFD2" />
        <ellipse cx="630" cy="722" rx="232" ry="52" fill="#F6F1E9" />
        <ellipse cx="630" cy="724" rx="150" ry="30" fill="#E3D8C8" />
        {/* handle */}
        <path d="M772 560c70-8 92 40 74 84-14 34-50 50-86 46" fill="none" stroke="#E4D9C9" strokeWidth="26" strokeLinecap="round" />
        {/* cup body */}
        <path d="M478 490 Q482 690 560 718 Q630 736 700 718 Q778 690 782 490 Z" fill="url(#hf-cup)" />
        {/* ears */}
        <path d="M560 486 574 444 592 486Z" fill="#E9DFD1" />
        <path d="M668 486 686 444 700 486Z" fill="#E9DFD1" />
        {/* rim + coffee */}
        <ellipse cx="630" cy="490" rx="152" ry="34" fill="#F7F2EA" />
        <ellipse cx="630" cy="494" rx="138" ry="27" fill="url(#hf-coffee)" />
        <path d="M630 512c-30-8-48-18-46-28 2-8 14-10 22-6 10 4 18 12 24 18 6-6 14-14 24-18 8-4 20-2 22 6 2 10-16 20-46 28z" fill="#F2E6D4" opacity="0.92" />
        {/* steam */}
        <g filter="url(#hf-blur-sm)" opacity="0.5" stroke="#FFFFFF" strokeWidth="14" fill="none" strokeLinecap="round">
          <path d="M610 440c-20-40 24-60 4-110s20-70 10-110" />
          <path d="M660 450c-16-36 20-56 4-96" opacity="0.7" />
        </g>
      </svg>
      {photo && heroSrc && (
        <Image
          src={heroSrc!}
          alt=""
          fill
          priority
          unoptimized={!!heroSrc?.startsWith("http")}
          sizes="100vw"
          className="object-cover"
          onError={() => setPhoto(false)}
        />
      )}
    </div>
  );
}
