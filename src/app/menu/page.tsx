import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { MenuSection } from "@/components/sections/MenuSection";
import { SignatureDrinks } from "@/components/sections/SignatureDrinks";
import { DrinkBuilder } from "@/components/sections/DrinkBuilder";

export const metadata: Metadata = {
  title: "Menu",
  description: "Coffee, ceremonial matcha, Korean specials, coolers, desserts and savoury plates at MEW CAFÉ, Pune.",
  alternates: { canonical: "/menu" },
};

export default function MenuPage() {
  return (
    <>
      <PageHeader
        eyebrow="The Menu"
        title="Something warm, something cold, something sweet."
        korean="메뉴"
        intro="Everything is made to order. Tap any item for tasting notes, dietary details and WhatsApp ordering."
      />
      <MenuSection standalone />
      <DrinkBuilder />
      <SignatureDrinks />
    </>
  );
}
