/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  MEW CAFÉ — SITE CONFIGURATION
 *  Every business detail lives here. Anything set to `null` (or an empty
 *  string) renders as a clearly-marked placeholder in the UI.
 *
 *  ✏️  EDITABLE PLACEHOLDER = value intentionally left blank. Fill it in.
 *  Nothing below has been invented — address, phone, hours and prices are
 *  all waiting for real information.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export interface OpeningHours {
  /** e.g. "Monday – Friday" */
  days: string;
  /** e.g. "8:00 am – 10:00 pm" */
  time: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  /** Digits only, international format, no "+" (e.g. 91 followed by the number). */
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  phone: string | null;
  email: string | null;
  instagram: { handle: string | null; url: string | null };
  socials: { label: string; url: string | null }[];
  address: {
    line1: string | null;
    line2: string | null;
    area: string | null;
    city: string;
    state: string;
    postalCode: string | null;
    country: string;
  };
  /** Latitude/longitude for precise directions. */
  geo: { lat: number; lng: number } | null;
  /** Google Maps "Embed a map" iframe src (Share → Embed a map → copy src). */
  mapEmbedUrl: string | null;
  hours: OpeningHours[] | null;
}

export const site: SiteConfig = {
  name: "MEW CAFÉ",
  shortName: "MEW",
  tagline: "A little pause. A lot of comfort.",
  description:
    "MEW CAFÉ is a Korean-inspired café in Pune — slow coffee, ceremonial matcha, soft desserts and a quiet corner of sunlight. A little pause. A lot of comfort.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.example.com").replace(/\/$/, ""), // ✏️ EDITABLE PLACEHOLDER
  locale: "en_IN",

  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""), // ✏️ EDITABLE PLACEHOLDER
  whatsappDefaultMessage: "Hi MEW CAFÉ! I'd like to place an order.",

  phone: null, // ✏️ EDITABLE PLACEHOLDER — e.g. "+91 …"
  email: null, // ✏️ EDITABLE PLACEHOLDER — e.g. "hello@yourdomain.com"

  instagram: {
    handle: null, // ✏️ EDITABLE PLACEHOLDER — e.g. "@mewcafe.pune"
    url: null, //    ✏️ EDITABLE PLACEHOLDER — e.g. "https://instagram.com/…"
  },
  socials: [
    { label: "Instagram", url: null }, // ✏️ EDITABLE PLACEHOLDER
    { label: "Zomato", url: null }, //    ✏️ EDITABLE PLACEHOLDER
    { label: "Swiggy", url: null }, //    ✏️ EDITABLE PLACEHOLDER
  ],

  address: {
    line1: null, // ✏️ EDITABLE PLACEHOLDER — street / building
    line2: null, // ✏️ EDITABLE PLACEHOLDER — landmark (optional)
    area: null, //  ✏️ EDITABLE PLACEHOLDER — neighbourhood
    city: "Pune",
    state: "Maharashtra",
    postalCode: null, // ✏️ EDITABLE PLACEHOLDER
    country: "IN",
  },
  geo: null, //         ✏️ EDITABLE PLACEHOLDER — { lat: 18.xxxx, lng: 73.xxxx }
  mapEmbedUrl: null, // ✏️ EDITABLE PLACEHOLDER
  hours: null, //       ✏️ EDITABLE PLACEHOLDER — [{ days: "Mon – Sun", time: "…" }]
};

export const navLinks = [
  { href: "/", label: "Home", korean: "홈" },
  { href: "/menu", label: "Menu", korean: "메뉴" },
  { href: "/story", label: "Our Story", korean: "이야기" },
  { href: "/gallery", label: "Gallery", korean: "갤러리" },
  { href: "/visit", label: "Visit Us", korean: "오시는 길" },
] as const;
