"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import {
  bases, drinkName, ices, layersFor, milks, sweetLabel, toppings,
  type BaseId, type IceId, type MilkId, type Recipe, type TempId, type ToppingId,
} from "@/data/drinkBuilder";
import { useCan3D, useInView, useNearViewport } from "@/hooks/useCan3D";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { HandNote } from "@/components/decor/Decor";
import { cn, whatsappLink } from "@/lib/utils";

const DrinkScene = dynamic(() => import("@/components/three/DrinkScene"), { ssr: false, loading: () => null });

function Options<T extends string>({
  label, value, options, onChange,
}: { label: string; value: T; options: { id: T; label: string; ko?: string; color?: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="eyebrow">{label}</legend>
      <div role="radiogroup" aria-label={label} className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.id)}
              className={cn(
                "relative flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors duration-300",
                on ? "border-espresso bg-espresso text-ivory" : "border-espresso/20 text-espresso hover:border-espresso/50",
              )}
            >
              {o.color && <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: o.color }} aria-hidden />}
              {o.label}
              {o.ko && <span lang="ko" className={cn("text-xs", on ? "text-ivory/60" : "text-espresso/45")}>{o.ko}</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** 2D fallback glass (phones / no WebGL): CSS layers that pour in. */
function FlatGlass({ recipe }: { recipe: Recipe }) {
  const layers = layersFor(recipe);
  const cubes = recipe.temp === "hot" ? 0 : ices.find((i) => i.id === recipe.ice)!.cubes;
  return (
    <div className="relative mx-auto h-[380px] w-[220px]">
      <div className="absolute inset-x-0 bottom-0 top-6 overflow-hidden rounded-b-[38px] rounded-t-[6px] border-2 border-white/80 bg-white/20 shadow-lift [clip-path:polygon(0_0,100%_0,92%_100%,8%_100%)]">
        <div className="absolute inset-x-0 bottom-0 flex flex-col-reverse">
          {layers.map((l, i) => (
            <motion.div
              key={`${l.color}-${i}-${recipe.base}-${recipe.milk}`}
              initial={{ height: 0 }}
              animate={{ height: `${l.amount * 100 * 0.42 * 2}%` }}
              transition={{ duration: 0.9, delay: 0.15 + i * 0.9, ease: "easeOut" }}
              style={{ background: l.color, height: 0 }}
              className="w-full"
            />
          ))}
        </div>
        {Array.from({ length: cubes }, (_, i) => (
          <motion.span
            key={`${recipe.ice}-${i}`}
            initial={{ y: -300, rotate: 0 }}
            animate={{ y: 0, rotate: 20 + i * 15 }}
            transition={{ type: "spring", stiffness: 120, damping: 12, delay: 1 + i * 0.12 }}
            className="absolute h-10 w-10 rounded-md border border-white/70 bg-white/40"
            style={{ left: `${15 + (i * 23) % 60}%`, top: `${22 + (i % 3) * 10}%` }}
          />
        ))}
      </div>
      {recipe.temp === "iced" && <div className="absolute left-[60%] top-0 h-[300px] w-3 -rotate-12 rounded-full bg-rose" />}
    </div>
  );
}

export function DrinkBuilder() {
  const stage = useRef<HTMLDivElement>(null);
  const can3D = useCan3D({ minWidth: 640 });
  const near = useNearViewport(stage, "400px");
  const inView = useInView(stage);
  const [recipe, setRecipe] = useState<Recipe>({ base: "matcha", milk: "oat", ice: "regular", topping: "cream", temp: "iced", sweet: 40 });
  const set = <K extends keyof Recipe>(k: K, v: Recipe[K]) => setRecipe((r) => ({ ...r, [k]: v }));

  const name = drinkName(recipe);
  const wa = whatsappLink(
    `Hi MEW CAFÉ! I'd like to order my own creation: ${name} (${milks.find((m) => m.id === recipe.milk)!.label}, ${recipe.temp === "iced" ? ices.find((i) => i.id === recipe.ice)!.label.toLowerCase() + " ice" : "hot"}, ${sweetLabel(recipe.sweet).toLowerCase()}).`,
  );

  const surprise = () => {
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    setRecipe({
      base: pick(bases).id,
      milk: pick(milks).id,
      ice: pick(ices).id,
      topping: pick(toppings).id,
      temp: Math.random() < 0.75 ? "iced" : "hot",
      sweet: Math.round(Math.random() * 100),
    });
  };

  return (
    <section id="build" className="relative overflow-hidden bg-[#EFE6D8] py-28 md:py-40" aria-labelledby="build-title">
      <div className="container">
        <SectionHeading
          index="✦"
          eyebrow="Build your own"
          title="Make it yours."
          korean="나만의 음료"
          intro="Pick a base, a milk, ice and a topping — watch it pour, then send the order straight to our counter."
        />

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-12">
          <div ref={stage} className="relative h-[460px] lg:col-span-6 lg:h-[600px]">
            {can3D && near ? <DrinkScene recipe={recipe} active={inView} /> : <div className="pt-10"><FlatGlass recipe={recipe} /></div>}
            <AnimatePresence mode="wait">
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 10, rotate: -4 }}
                animate={{ opacity: 1, y: 0, rotate: -3 }}
                exit={{ opacity: 0, y: -8 }}
                className="absolute bottom-2 left-1/2 -translate-x-1/2"
              >
                <HandNote tone="paper" rotate={-3} className="whitespace-nowrap text-xl">
                  {name}
                </HandNote>
              </motion.div>
            </AnimatePresence>
            {can3D && <p className="absolute right-2 top-2 text-[0.62rem] uppercase tracking-[0.16em] text-espresso/50">Drag to turn the glass</p>}
          </div>

          <div className="space-y-7 lg:col-span-6">
            <Options<TempId> label="Hot or iced" value={recipe.temp} options={[{ id: "iced", label: "Iced", ko: "아이스" }, { id: "hot", label: "Hot", ko: "핫" }]} onChange={(v) => set("temp", v)} />
            <Options<BaseId> label="Base" value={recipe.base} options={bases} onChange={(v) => set("base", v)} />
            <Options<MilkId> label="Milk" value={recipe.milk} options={milks.map((m) => ({ ...m, color: m.id === "none" ? undefined : m.color }))} onChange={(v) => set("milk", v)} />
            {recipe.temp === "iced" && <Options<IceId> label="Ice" value={recipe.ice} options={ices} onChange={(v) => set("ice", v)} />}
            <Options<ToppingId> label="Topping" value={recipe.topping} options={toppings} onChange={(v) => set("topping", v)} />
            <label className="block">
              <span className="eyebrow">Sweetness · {sweetLabel(recipe.sweet)}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={recipe.sweet}
                onChange={(e) => set("sweet", Number(e.target.value))}
                className="mt-3 w-full max-w-sm accent-[#8B5E3C]"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {wa ? (
                <MagneticButton href={wa} external>Order this on WhatsApp <Arrow /></MagneticButton>
              ) : (
                <span className="placeholder-chip">WhatsApp ordering — add number</span>
              )}
              <MagneticButton variant="outline" onClick={surprise}>Surprise me ✦</MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
