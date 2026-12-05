import { Walkthrough } from "@/components/sections/Walkthrough";
import { Intro } from "@/components/sections/Intro";
import { SignatureDrinks } from "@/components/sections/SignatureDrinks";
import { MenuSection } from "@/components/sections/MenuSection";
import { FeaturedDrink } from "@/components/sections/FeaturedDrink";
import { Gallery } from "@/components/sections/Gallery";
import { Story } from "@/components/sections/Story";
import { Visit } from "@/components/sections/Visit";
import { InstaGrid } from "@/components/sections/InstaGrid";
import { Marquee } from "@/components/ui/Marquee";
import { MemoWall } from "@/components/sections/MemoWall";
import { DrinkBuilder } from "@/components/sections/DrinkBuilder";
import { LatteArt } from "@/components/sections/LatteArt";

export default function HomePage() {
  return (
    <>
      {/* The 3D walk into the café — full quality on laptops, a lighter build on phones,
          and a still photo where 3D isn't a good idea (see useQuality3D). */}
      <Walkthrough />
      <Intro />
      <Marquee items={["Slow coffee", "Ceremonial matcha", "Warm bulbs & rattan", "Injeolmi everything", "Leave a note", "A little pause"]} />
      <SignatureDrinks />
      <MenuSection />
      <FeaturedDrink />
      <DrinkBuilder />
      <Gallery />
      <MemoWall />
      <LatteArt />
      <Story />
      <Visit />
      <InstaGrid />
    </>
  );
}
