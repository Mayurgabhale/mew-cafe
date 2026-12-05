"use client";

import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { HandNote } from "@/components/decor/Decor";
import { cn } from "@/lib/utils";

/*
  Draw your own latte art. Two tools, like a real barista:
    · Pour  — press and hold to pour steamed milk; it blooms outward, and
              wiggling while you pour builds rosetta-like ripples.
    · Etch  — drag through the foam; it smears milk and crema like a pick.
  The surface slowly settles (a gentle blur), so it feels liquid.
  Everything runs on a 2D canvas — no libraries — and works with touch.
*/

const SIZE = 560;
const MILK = [247, 236, 220];

function paintCrema(g: CanvasRenderingContext2D) {
  const c = SIZE / 2;
  const grd = g.createRadialGradient(c, c, 0, c, c, c);
  grd.addColorStop(0, "#A8724B");
  grd.addColorStop(0.6, "#8A5A39");
  grd.addColorStop(0.9, "#6B4229");
  grd.addColorStop(1, "#4A2C1B");
  g.fillStyle = grd;
  g.fillRect(0, 0, SIZE, SIZE);
  // crema speckles
  for (let i = 0; i < 2600; i++) {
    g.globalAlpha = 0.04 + Math.random() * 0.08;
    g.fillStyle = Math.random() > 0.5 ? "#C99467" : "#4E2F1D";
    g.beginPath();
    g.arc(Math.random() * SIZE, Math.random() * SIZE, 1 + Math.random() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

function milkBlob(g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
  const grd = g.createRadialGradient(x, y, 0, x, y, r);
  grd.addColorStop(0, `rgba(${MILK.join(",")},${a})`);
  grd.addColorStop(0.65, `rgba(${MILK.join(",")},${a * 0.9})`);
  grd.addColorStop(1, `rgba(${MILK.join(",")},0)`);
  g.fillStyle = grd;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** Smudge: copy a soft disc of the canvas from `from` to `to` (liquify-style drag). */
function smudge(g: CanvasRenderingContext2D, scratch: HTMLCanvasElement, fx: number, fy: number, tx: number, ty: number, r: number) {
  const sg = scratch.getContext("2d")!;
  const d = r * 2;
  sg.clearRect(0, 0, d, d);
  sg.globalCompositeOperation = "source-over";
  sg.drawImage(g.canvas, fx - r, fy - r, d, d, 0, 0, d, d);
  // feather the copied disc
  sg.globalCompositeOperation = "destination-in";
  const m = sg.createRadialGradient(r, r, 0, r, r, r);
  m.addColorStop(0, "rgba(0,0,0,0.9)");
  m.addColorStop(0.7, "rgba(0,0,0,0.5)");
  m.addColorStop(1, "rgba(0,0,0,0)");
  sg.fillStyle = m;
  sg.fillRect(0, 0, d, d);
  sg.globalCompositeOperation = "source-over";
  g.drawImage(scratch, tx - r, ty - r);
}

const prompts = ["a heart ♡", "a rosetta", "a tulip", "a cat face =^.^=", "your initials", "a sun ☀"];

export function LatteArt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scratch = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<"pour" | "etch">("pour");
  const [prompt, setPrompt] = useState(prompts[0]);
  const state = useRef({ down: false, x: 0, y: 0, px: 0, py: 0, pourR: 6, t: 0 });

  const reset = useCallback(() => {
    const g = canvas.current?.getContext("2d");
    if (g) paintCrema(g);
  }, []);

  useEffect(() => {
    scratch.current = document.createElement("canvas");
    scratch.current.width = scratch.current.height = 80;
    reset();
    setPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
  }, [reset]);

  // animation loop: pouring grows the bloom, and the surface gently settles
  useEffect(() => {
    let raf = 0;
    let frame = 0;
    const loop = () => {
      const g = canvas.current?.getContext("2d");
      const s = state.current;
      if (g) {
        if (s.down && tool === "pour") {
          s.pourR = Math.min(95, s.pourR + 0.9);
          milkBlob(g, s.x, s.y, s.pourR, 0.16);
          // the pour pushes foam forward in the direction of motion
          const dx = s.x - s.px, dy = s.y - s.py;
          if (Math.hypot(dx, dy) > 1 && scratch.current) smudge(g, scratch.current, s.px, s.py, s.x + dx * 0.6, s.y + dy * 0.6, 26);
          s.px = s.x;
          s.py = s.y;
        }
        frame++;
        if (frame % 24 === 0) {
          // settle: a whisper of blur so edges soften like real foam
          g.filter = "blur(0.6px)";
          g.globalAlpha = 0.5;
          g.drawImage(g.canvas, 0, 0);
          g.filter = "none";
          g.globalAlpha = 1;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tool]);

  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pos(e);
    Object.assign(state.current, { down: true, x: p.x, y: p.y, px: p.x, py: p.y, pourR: 6 });
  };
  const onMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.down) return;
    const p = pos(e);
    if (tool === "etch") {
      const g = canvas.current!.getContext("2d")!;
      const steps = Math.max(1, Math.ceil(Math.hypot(p.x - s.x, p.y - s.y) / 3));
      for (let i = 1; i <= steps; i++) {
        const fx = s.x + ((p.x - s.x) * (i - 1)) / steps;
        const fy = s.y + ((p.y - s.y) * (i - 1)) / steps;
        const tx = s.x + ((p.x - s.x) * i) / steps;
        const ty = s.y + ((p.y - s.y) * i) / steps;
        smudge(g, scratch.current!, fx, fy, tx, ty, 14);
      }
    }
    s.x = p.x;
    s.y = p.y;
  };
  const onUp = () => {
    state.current.down = false;
  };

  const save = () => {
    const c = canvas.current;
    if (!c) return;
    // export as a round cup on a cream background with a little signature
    const out = document.createElement("canvas");
    out.width = out.height = 720;
    const g = out.getContext("2d")!;
    g.fillStyle = "#F5F0E8";
    g.fillRect(0, 0, 720, 720);
    g.save();
    g.beginPath();
    g.arc(360, 340, 270, 0, Math.PI * 2);
    g.fillStyle = "#FBF8F2";
    g.fill();
    g.beginPath();
    g.arc(360, 340, 236, 0, Math.PI * 2);
    g.clip();
    g.drawImage(c, 124, 104, 472, 472);
    g.restore();
    g.fillStyle = "#4A332A";
    g.font = '700 34px "Gaegu", cursive';
    g.textAlign = "center";
    g.fillText("my latte art · MEW CAFÉ", 360, 680);
    const a = document.createElement("a");
    a.download = "mew-latte-art.png";
    a.href = out.toDataURL("image/png");
    a.click();
  };

  return (
    <section id="latte-art" className="relative overflow-hidden py-20 sm:py-28 md:py-40" aria-labelledby="latte-title">
      <div className="container grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            index="✦"
            eyebrow="Barista for a minute"
            title="Draw your own latte art."
            korean="라떼 아트"
            intro="Hold to pour steamed milk — wiggle as you pour for ripples. Then switch to the pick and drag through the foam."
          />
          <div className="mt-10 flex flex-wrap gap-2" role="radiogroup" aria-label="Latte art tool">
            {(["pour", "etch"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={tool === t}
                onClick={() => setTool(t)}
                className={cn(
                  "rounded-full border px-5 py-2.5 text-sm transition-colors",
                  tool === t ? "border-espresso bg-espresso text-ivory" : "border-espresso/20 text-espresso hover:border-espresso/50",
                )}
              >
                {t === "pour" ? "🥛 Pour milk" : "✎ Etch with a pick"}
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <MagneticButton variant="outline" onClick={reset}>Fresh cup</MagneticButton>
            <MagneticButton onClick={save}>Save my art ↓</MagneticButton>
          </div>
          <HandNote tone="yellow" rotate={2} className="mt-10 inline-block">
            Today&apos;s challenge: draw {prompt}
          </HandNote>
        </div>

        <div className="flex justify-center lg:col-span-7">
          {/* top-down cup on a saucer */}
          <motion.div
            initial={{ rotate: -8, opacity: 0, scale: 0.95 }}
            whileInView={{ rotate: 0, opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-square w-full max-w-[560px]"
          >
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#FBF8F2_60%,#E9DFD1_100%)] shadow-lift" />
            <div className="absolute right-[-6%] top-1/2 h-[16%] w-[16%] -translate-y-1/2 rounded-full border-[14px] border-[#F3ECE1] shadow-soft" aria-hidden />
            <div className="absolute inset-[9%] rounded-full bg-[#F3ECE1] shadow-[inset_0_6px_18px_rgba(74,51,42,0.25)]" />
            <canvas
              ref={canvas}
              width={SIZE}
              height={SIZE}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={onUp}
              className="absolute inset-[13%] h-[74%] w-[74%] cursor-crosshair touch-none rounded-full shadow-[inset_0_0_30px_rgba(0,0,0,0.35)]"
              aria-label="Latte art canvas: press and drag to draw"
              role="img"
              data-cursor="draw"
              data-lenis-prevent
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
