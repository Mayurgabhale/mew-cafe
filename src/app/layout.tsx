import type { Metadata, Viewport } from "next";
// Fonts are self-hosted from npm (no Google Fonts request at runtime or build).
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/manrope";
import "@fontsource/gaegu/400.css";
import "@fontsource/gaegu/700.css";
import "./globals.css";
import { site } from "@/config/site";
import { Providers } from "@/components/providers/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Loader } from "@/components/ui/Loader";
import { Cursor } from "@/components/ui/Cursor";
import { JsonLd } from "@/components/seo/JsonLd";
import { PullCord } from "@/components/ui/PullCord";
import { AmbientSound } from "@/components/ui/AmbientSound";
import { CafeCat } from "@/components/ui/CafeCat";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "MEW CAFÉ",
    "Korean café Pune",
    "aesthetic café Pune",
    "matcha Pune",
    "specialty coffee Pune",
    "bingsu Pune",
    "croffle",
    "Korean desserts",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${site.name} — ${site.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ["/og.jpg"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#F5F0E8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen overflow-x-hidden">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-espresso focus:px-5 focus:py-2.5 focus:text-ivory"
        >
          Skip to content
        </a>
        <JsonLd />
        <Providers>
          <Loader />
          <Navbar />
          <PullCord />
          <main id="main">{children}</main>
          <Footer />
          <Cursor />
          <CafeCat />
          <AmbientSound />
        </Providers>
        <div aria-hidden className="grain animate-grain" />
      </body>
    </html>
  );
}
