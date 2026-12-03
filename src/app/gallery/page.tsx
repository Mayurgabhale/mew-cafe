import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Gallery } from "@/components/sections/Gallery";
import { InstaGrid } from "@/components/sections/InstaGrid";
import { MemoWall } from "@/components/sections/MemoWall";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Pale stone, warm wood and a lot of light — inside MEW CAFÉ, Pune.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageHeader eyebrow="Gallery" title="Pale stone, warm wood, and a lot of light." korean="갤러리" />
      <Gallery standalone />
      <MemoWall />
      <InstaGrid />
    </>
  );
}
