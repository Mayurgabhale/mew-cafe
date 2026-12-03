"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
  Cosy café ambience, synthesised live with the Web Audio API — no audio
  files to download. Layers: rain on the window, soft café murmur, the odd
  cup clink, and slow lo-fi keys with vinyl crackle. Off by default; it only
  starts when the visitor turns it on (browsers require a click anyway).
*/

type Layer = "rain" | "murmur" | "clinks" | "keys";
const LAYERS: { id: Layer; label: string; ko: string }[] = [
  { id: "rain", label: "Rain on the window", ko: "빗소리" },
  { id: "murmur", label: "Café murmur", ko: "웅성웅성" },
  { id: "clinks", label: "Cups & spoons", ko: "달그락" },
  { id: "keys", label: "Lo-fi keys", ko: "로파이" },
];

interface Engine {
  ctx: AudioContext;
  master: GainNode;
  gains: Record<Layer, GainNode>;
  timers: number[];
}

function noiseBuffer(ctx: AudioContext, seconds: number, brown = false) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}

function loop(ctx: AudioContext, buf: AudioBuffer) {
  const s = ctx.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  s.start();
  return s;
}

function buildEngine(): Engine {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const mk = () => {
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(master);
    return g;
  };
  const gains = { rain: mk(), murmur: mk(), clinks: mk(), keys: mk() } as Record<Layer, GainNode>;
  const timers: number[] = [];
  const white = noiseBuffer(ctx, 3);
  const brown = noiseBuffer(ctx, 4, true);

  // ── rain: band-limited noise + random droplets
  {
    const src = loop(ctx, white);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 500;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 5200;
    const g = ctx.createGain();
    g.gain.value = 0.16;
    src.connect(hp).connect(lp).connect(g).connect(gains.rain);
    const drop = () => {
      const t = ctx.currentTime;
      const s = ctx.createBufferSource();
      s.buffer = white;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2500 + Math.random() * 3500;
      bp.Q.value = 8;
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.25 * Math.random(), t);
      e.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      s.connect(bp).connect(e).connect(gains.rain);
      s.start(t, Math.random() * 2, 0.05);
    };
    timers.push(window.setInterval(() => Math.random() < 0.7 && drop(), 70));
  }

  // ── murmur: low brown noise breathing slowly, like distant conversation
  {
    const src = loop(ctx, brown);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 650;
    const bp = ctx.createBiquadFilter();
    bp.type = "peaking";
    bp.frequency.value = 300;
    bp.gain.value = 6;
    const g = ctx.createGain();
    g.gain.value = 0.45;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.15;
    lfo.connect(lfoGain).connect(g.gain);
    lfo.start();
    src.connect(lp).connect(bp).connect(g).connect(gains.murmur);
  }

  // ── cups & spoons: occasional bright clinks, panned around the room
  {
    const clink = () => {
      const t = ctx.currentTime;
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.random() * 1.6 - 0.8;
      pan.connect(gains.clinks);
      const base = 2200 + Math.random() * 1600;
      [1, 1.51, 2.76].forEach((ratio, i) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = base * ratio;
        const e = ctx.createGain();
        e.gain.setValueAtTime(0.09 / (i + 1), t);
        e.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 - i * 0.1);
        o.connect(e).connect(pan);
        o.start(t);
        o.stop(t + 0.6);
      });
      if (Math.random() < 0.4) setTimeout(clink, 120 + Math.random() * 200);
    };
    const schedule = () => {
      clink();
      timers.push(window.setTimeout(schedule, 4000 + Math.random() * 9000));
    };
    timers.push(window.setTimeout(schedule, 1500));
  }

  // ── lo-fi keys: Fmaj7 → Em7 → Dm7 → Cmaj7, soft and filtered, plus crackle
  {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    lp.connect(gains.keys);
    const chords = [
      [53, 57, 60, 64],
      [52, 55, 59, 62],
      [50, 53, 57, 60],
      [48, 52, 55, 59],
    ];
    const hz = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
    let step = 0;
    const play = () => {
      const t = ctx.currentTime + 0.05;
      chords[step % chords.length].forEach((n, i) => {
        const o = ctx.createOscillator();
        o.type = i === 0 ? "triangle" : "sine";
        o.frequency.value = hz(n + (i === 0 ? -12 : 0));
        o.detune.value = (Math.random() - 0.5) * 12; // slightly warbly tape
        const e = ctx.createGain();
        e.gain.setValueAtTime(0, t + i * 0.05);
        e.gain.linearRampToValueAtTime(0.05, t + i * 0.05 + 0.25);
        e.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
        o.connect(e).connect(lp);
        o.start(t + i * 0.05);
        o.stop(t + 3.8);
      });
      step++;
    };
    play();
    timers.push(window.setInterval(play, 3200));
    const crackle = () => {
      const t = ctx.currentTime;
      const s = ctx.createBufferSource();
      s.buffer = white;
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.05 * Math.random(), t);
      e.gain.exponentialRampToValueAtTime(0.0001, t + 0.01);
      s.connect(e).connect(gains.keys);
      s.start(t, Math.random() * 2, 0.012);
    };
    timers.push(window.setInterval(() => Math.random() < 0.35 && crackle(), 60));
  }

  return { ctx, master, gains, timers };
}

const LEVEL: Record<Layer, number> = { rain: 0.8, murmur: 0.7, clinks: 0.8, keys: 0.9 };

export function AmbientSound() {
  const engine = useRef<Engine | null>(null);
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ rain: true, murmur: true, clinks: true, keys: true });

  // apply volume + layer mix
  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    const t = e.ctx.currentTime;
    e.master.gain.cancelScheduledValues(t);
    e.master.gain.linearRampToValueAtTime(on ? volume * 0.9 : 0, t + 0.8);
    (Object.keys(layers) as Layer[]).forEach((l) => {
      e.gains[l].gain.cancelScheduledValues(t);
      e.gains[l].gain.linearRampToValueAtTime(layers[l] ? LEVEL[l] : 0, t + 0.6);
    });
    if (on && e.ctx.state === "suspended") e.ctx.resume();
    if (!on) {
      const id = window.setTimeout(() => engine.current?.ctx.state === "running" && !on && engine.current.ctx.suspend(), 900);
      return () => clearTimeout(id);
    }
  }, [on, volume, layers]);

  useEffect(
    () => () => {
      const e = engine.current;
      if (!e) return;
      e.timers.forEach((id) => {
        clearInterval(id);
        clearTimeout(id);
      });
      e.ctx.close();
    },
    [],
  );

  const toggle = () => {
    if (!engine.current) {
      try {
        engine.current = buildEngine();
      } catch {
        return;
      }
    }
    setOn((v) => !v);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[86] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            className="w-72 rounded-[6px] bg-ivory/95 p-5 shadow-lift backdrop-blur-md"
            role="dialog"
            aria-label="Café sounds"
          >
            <p className="font-hand text-xl text-espresso">café sounds · 카페 소리</p>
            <ul className="mt-3 space-y-2">
              {LAYERS.map((l) => (
                <li key={l.id}>
                  <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-charcoal">
                    <span>
                      {l.label} <span lang="ko" className="text-espresso/45">{l.ko}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={layers[l.id]}
                      onChange={(e) => setLayers((s) => ({ ...s, [l.id]: e.target.checked }))}
                      className="h-4 w-4 accent-[#8B5E3C]"
                    />
                  </label>
                </li>
              ))}
            </ul>
            <label className="mt-4 block text-xs uppercase tracking-[0.14em] text-espresso/60">
              Volume
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="mt-2 w-full accent-[#8B5E3C]"
              />
            </label>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="grid h-11 w-11 place-items-center rounded-full bg-ivory/90 text-espresso shadow-soft backdrop-blur transition hover:bg-ivory"
          aria-label="Sound settings"
          aria-expanded={open}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
            <path d="M4 6h12M4 10h12M4 14h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="8" cy="6" r="1.8" fill="currentColor" />
            <circle cx="13" cy="10" r="1.8" fill="currentColor" />
            <circle cx="6" cy="14" r="1.8" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={on}
          className={cn(
            "flex h-11 items-center gap-3 rounded-full px-5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] shadow-soft backdrop-blur transition",
            on ? "bg-espresso text-ivory" : "bg-ivory/90 text-espresso hover:bg-ivory",
          )}
        >
          <span className="flex h-4 items-end gap-[3px]" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                className="block w-[3px] rounded-full bg-current"
                animate={on ? { height: ["30%", "100%", "45%", "80%", "30%"] } : { height: "30%" }}
                transition={on ? { duration: 1.1 + i * 0.17, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
              />
            ))}
          </span>
          {on ? "Sounds on" : "Café sounds"}
        </button>
      </div>
    </div>
  );
}
