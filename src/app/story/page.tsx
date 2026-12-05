import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Story } from "@/components/sections/Story";
import { Reveal } from "@/components/ui/Reveal";
import { Marquee } from "@/components/ui/Marquee";

export const metadata: Metadata = {
  title: "Our Story",
  description: "Why we built MEW CAFÉ — a slow corner of Seoul, poured in Pune.",
  alternates: { canonical: "/story" },
};

/** A day at MEW — editable starter copy describing the café's rhythm (no times are promised). */
const day = [
  { when: "Morning", k: "아침", t: "First light", d: "The espresso machine warms up, the bakery tray comes out, the window seat fills with sun." },
  { when: "Midday", k: "점심", t: "Toasties & talk", d: "Kimchi toasties, egg drop sandwiches and the clink of iced americanos." },
  { when: "Afternoon", k: "오후", t: "The slow hour", d: "Leaf shadows on the stone counter. A bingsu to share. Nobody is in a hurry." },
  { when: "Evening", k: "저녁", t: "Last pour", d: "Hojicha, a final croffle, and the soft lamps come on." },
];

export default function StoryPage() {
  return (
    <>
      <PageHeader eyebrow="Our Story" title="A little pause. A lot of comfort." korean="우리의 이야기" />
      <Story standalone />
      <Marquee items={["Slowness", "Warmth", "Care", "Comfort"]} />
      <section className="container py-20 sm:py-28 md:py-40" aria-labelledby="day-title">
        <Reveal>
          <h2 id="day-title" className="text-display-md text-espresso">A day at MEW</h2>
        </Reveal>
        <ol className="mt-16 grid gap-px overflow-hidden rounded-[2px] bg-espresso/10 sm:grid-cols-2 lg:grid-cols-4">
          {day.map((d, i) => (
            <Reveal as="li" key={d.when} delay={i * 0.08} className="bg-ivory p-8">
              <p className="eyebrow">{d.when} <span lang="ko" className="ml-2 font-serif text-base text-espresso/45">{d.k}</span></p>
              <h3 className="mt-6 font-serif text-2xl text-espresso">{d.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-soft">{d.d}</p>
            </Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
