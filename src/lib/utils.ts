import { site } from "@/config/site";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const hasWhatsApp = () => site.whatsappNumber.length >= 10;

export function whatsappLink(message: string = site.whatsappDefaultMessage): string | null {
  if (!hasWhatsApp()) return null;
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function formattedAddress(): string | null {
  const a = site.address;
  if (!a.line1) return null;
  return [a.line1, a.line2, a.area, `${a.city}${a.postalCode ? ` ${a.postalCode}` : ""}`, a.state]
    .filter(Boolean)
    .join(", ");
}

/**
 * Google Maps directions link. Uses exact coordinates when supplied, then the
 * full address, and only falls back to a name search while both are missing.
 */
export function directionsLink(): string {
  const base = "https://www.google.com/maps/dir/?api=1&destination=";
  if (site.geo) return `${base}${site.geo.lat},${site.geo.lng}`;
  const addr = formattedAddress();
  return `${base}${encodeURIComponent(addr ?? `${site.name} ${site.address.city}`)}`;
}

export function formatPrice(price: number | null): string {
  if (price === null) return "Price TBC";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}
