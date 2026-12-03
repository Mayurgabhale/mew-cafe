import { site } from "@/config/site";

/**
 * Structured data (schema.org CafeOrCoffeeShop). Only fields that are actually
 * configured are emitted — no invented address, phone or hours.
 */
export function JsonLd() {
  const a = site.address;
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: site.name,
    slogan: site.tagline,
    description: site.description,
    url: site.url,
    servesCuisine: ["Coffee", "Korean", "Desserts"],
    address: {
      "@type": "PostalAddress",
      addressLocality: a.city,
      addressRegion: a.state,
      addressCountry: a.country,
      ...(a.line1 ? { streetAddress: [a.line1, a.line2].filter(Boolean).join(", ") } : {}),
      ...(a.postalCode ? { postalCode: a.postalCode } : {}),
    },
  };
  if (site.phone) data.telephone = site.phone;
  if (site.email) data.email = site.email;
  if (site.geo) data.geo = { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng };
  const sameAs = [site.instagram.url, ...site.socials.map((s) => s.url)].filter(Boolean);
  if (sameAs.length) data.sameAs = Array.from(new Set(sameAs));
  if (site.hours) data.openingHours = site.hours.map((h) => `${h.days} ${h.time}`);

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
