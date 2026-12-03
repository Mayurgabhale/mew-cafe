/** Options for the "build your own drink" experience. ✏️ Edit freely. */

export type BaseId = "matcha" | "espresso" | "strawberry" | "hojicha" | "injeolmi" | "chai";
export type MilkId = "whole" | "oat" | "none";
export type IceId = "none" | "regular" | "extra";
export type ToppingId = "none" | "cream" | "strawberry" | "boba" | "cinnamon";
export type TempId = "iced" | "hot";

export interface Recipe {
  base: BaseId;
  milk: MilkId;
  ice: IceId;
  topping: ToppingId;
  temp: TempId;
  sweet: number; // 0–100
}

export const bases: { id: BaseId; label: string; ko: string; color: string; drink: string }[] = [
  { id: "matcha", label: "Matcha", ko: "말차", color: "#7FA04E", drink: "Matcha Latte" },
  { id: "espresso", label: "Espresso", ko: "에스프레소", color: "#5B3A26", drink: "Latte" },
  { id: "strawberry", label: "Strawberry", ko: "딸기", color: "#D9475B", drink: "Strawberry Milk" },
  { id: "hojicha", label: "Hojicha", ko: "호지차", color: "#9C6B45", drink: "Hojicha Latte" },
  { id: "injeolmi", label: "Injeolmi", ko: "인절미", color: "#D9B98C", drink: "Injeolmi Latte" },
  { id: "chai", label: "Masala Chai", ko: "차이", color: "#B9825A", drink: "Chai Latte" },
];

export const milks: { id: MilkId; label: string; color: string }[] = [
  { id: "whole", label: "Whole milk", color: "#F7F2E8" },
  { id: "oat", label: "Oat milk", color: "#EFE3CC" },
  { id: "none", label: "No milk", color: "#FFFFFF" },
];

export const ices: { id: IceId; label: string; cubes: number }[] = [
  { id: "none", label: "No ice", cubes: 0 },
  { id: "regular", label: "Regular", cubes: 4 },
  { id: "extra", label: "Extra", cubes: 7 },
];

export const toppings: { id: ToppingId; label: string; ko: string }[] = [
  { id: "none", label: "Nothing", ko: "없음" },
  { id: "cream", label: "Cream cloud", ko: "크림" },
  { id: "strawberry", label: "Fresh strawberry", ko: "딸기" },
  { id: "boba", label: "Brown-sugar boba", ko: "펄" },
  { id: "cinnamon", label: "Cinnamon dust", ko: "시나몬" },
];

export interface Layer {
  color: string;
  amount: number; // fraction of the glass
}

/** Liquid layers from the bottom of the glass up. */
export function layersFor(r: Recipe): Layer[] {
  const base = bases.find((b) => b.id === r.base)!;
  const milk = milks.find((m) => m.id === r.milk)!;
  const total = 0.82;
  if (r.milk === "none") return [{ color: base.color, amount: total }];
  if (r.base === "strawberry") {
    // fruit purée sits at the bottom, milk on top
    return [
      { color: base.color, amount: 0.26 },
      { color: milk.color, amount: total - 0.26 },
    ];
  }
  if (r.base === "injeolmi" || r.base === "chai") {
    // these are blended — one creamy layer
    return [{ color: base.color, amount: total }];
  }
  // classic layered latte: milk below, the shot floating on top
  return [
    { color: milk.color, amount: 0.5 },
    { color: base.color, amount: total - 0.5 },
  ];
}

export function drinkName(r: Recipe): string {
  const base = bases.find((b) => b.id === r.base)!;
  const milk = r.milk === "oat" ? "Oat " : "";
  const temp = r.temp === "iced" ? "Iced " : "Hot ";
  let core = base.drink;
  if (r.milk === "none") {
    core = { matcha: "Matcha", espresso: "Americano", strawberry: "Strawberry Ade", hojicha: "Hojicha", injeolmi: "Injeolmi Shake", chai: "Black Chai" }[r.base];
  }
  const top = toppings.find((t) => t.id === r.topping)!;
  return `${temp}${milk}${core}${r.topping !== "none" ? ` · ${top.label}` : ""}`;
}

export function sweetLabel(n: number) {
  if (n <= 10) return "No sugar";
  if (n <= 40) return "Lightly sweet";
  if (n <= 70) return "Sweet";
  return "Extra sweet";
}
