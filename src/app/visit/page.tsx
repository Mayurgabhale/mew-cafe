import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Visit } from "@/components/sections/Visit";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Visit Us",
  description: `Find ${site.name} in ${site.address.city} — directions, opening hours and contact details.`,
  alternates: { canonical: "/visit" },
};

export default function VisitPage() {
  return (
    <>
      <PageHeader eyebrow="Visit Us" title="Come for a cup. Stay for the light." korean="오시는 길" />
      <Visit standalone />
    </>
  );
}
