import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { navLinks, site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return navLinks.map((l) => ({
    url: `${site.url}${l.href === "/" ? "" : l.href}`,
    lastModified: new Date(),
    changeFrequency: l.href === "/menu" ? "weekly" : "monthly",
    priority: l.href === "/" ? 1 : 0.7,
  }));
}
