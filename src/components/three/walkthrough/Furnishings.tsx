"use client";

/*
  Furnishings for the MEW CAFÉ interior: bentwood chairs, birch tables, table
  settings, the dressed coffee bar (espresso machine, grinders, pastry case…),
  floating shelves, wall shelves and the cubby props.

  Everything is built from simple primitives with shared materials so the room
  stays light enough for phones. Each prop faces +z (toward the room) unless
  noted, sits on y = 0 of its group, and is sized in metres.
*/

import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { Box, Leaves, mats, vine, type LeafT } from "./parts";
import { rand } from "./walkTextures";
import { BudVase, EdisonBulb } from "../Interior";

type V3 = [number, number, number];

// ── shared materials ─────────────────────────────────────────────────────────

function makeFm() {
  const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
  return {
    ceramic: std("#F4EEE4", { roughness: 0.26 }),
    ceramicSage: std("#A9BFA0", { roughness: 0.3 }),
    ceramicBlush: std("#E6B4AA", { roughness: 0.3 }),
    ceramicCharcoal: std("#3B3532", { roughness: 0.32 }),
    ceramicSky: std("#9FB8CC", { roughness: 0.3 }),
    ceramicHoney: std("#E2B45E", { roughness: 0.3 }),
    chrome: std("#DCDAD6", { metalness: 1, roughness: 0.14 }),
    brushed: std("#BDB8B0", { metalness: 0.9, roughness: 0.3 }),
    black: std("#1F1B19", { metalness: 0.25, roughness: 0.45 }),
    blackGloss: std("#151312", { metalness: 0.2, roughness: 0.16 }),
    olive: std("#6E7A48", { roughness: 0.92 }),
    cream: std("#EDE2CC", { roughness: 0.95 }),
    beans: std("#3A2216", { roughness: 0.65 }),
    matchaPowder: std("#86A85E", { roughness: 0.8 }),
    tinGreen: std("#7FA36B", { metalness: 0.55, roughness: 0.32 }),
    tinCream: std("#EFE6D2", { metalness: 0.45, roughness: 0.35 }),
    kraft: std("#C39769", { roughness: 0.9 }),
    paper: std("#F8F2E7", { roughness: 0.95 }),
    soil: std("#3A2A20", { roughness: 1 }),
    succulent: std("#7EA48C", { roughness: 0.6 }),
    succulentPink: std("#C98F9A", { roughness: 0.6 }),
    leafGreen: std("#4F7E3F", { roughness: 0.7 }),
    glass: new THREE.MeshStandardMaterial({ color: "#EAF3F2", transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.15, depthWrite: false }),
    glassJar: new THREE.MeshStandardMaterial({ color: "#F2F6F4", transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.1, depthWrite: false }),
    caseLight: new THREE.MeshStandardMaterial({ color: "#FFF3DE", emissive: "#FFD9A0", emissiveIntensity: 1.6, toneMapped: false }),
    fairy: new THREE.MeshStandardMaterial({ color: "#FFE9C2", emissive: "#FFC36E", emissiveIntensity: 3.2, toneMapped: false }),
    cake: std("#F3E3CC", { roughness: 0.8 }),
    cakeMatcha: std("#A6C27E", { roughness: 0.8 }),
    cakeBerry: std("#E7A1A8", { roughness: 0.75 }),
    cakeChoc: std("#5A3524", { roughness: 0.7 }),
    pastry: std("#D99A4E", { roughness: 0.6 }),
    cookie: std("#C58D55", { roughness: 0.85 }),
    berry: std("#C4303F", { roughness: 0.4 }),
  };
}
let _fm: ReturnType<typeof makeFm> | null = null;
export const fm = () => (_fm ??= makeFm());

// ── canvas textures (drawn once) ────────────────────────────────────────────

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

let _blob: THREE.Texture | null = null;
/** Soft dark radial blob — fakes the contact shadow under tables and chairs. */
function blobTex() {
  return (_blob ??= canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(28,16,8,0.6)");
    gr.addColorStop(0.5, "rgba(28,16,8,0.28)");
    gr.addColorStop(1, "rgba(28,16,8,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  }, false));
}

let _rug: THREE.Texture | null = null;
/** Woven jute rug with a darker border band and a fringe. */
export function rugTexture() {
  return (_rug ??= canvasTex(512, 512, (g) => {
    const r = rand(9);
    g.fillStyle = "#C9AE82";
    g.fillRect(0, 0, 512, 512);
    // basket weave
    for (let y = 0; y < 512; y += 8)
      for (let x = 0; x < 512; x += 8) {
        const k = ((x >> 3) + (y >> 3)) % 2;
        g.fillStyle = k ? "rgba(120,88,48,0.18)" : "rgba(255,240,210,0.12)";
        g.fillRect(x, y, 8, 8);
        g.fillStyle = `rgba(90,62,30,${0.05 + r() * 0.08})`;
        if (k) g.fillRect(x, y + 3, 8, 1.5);
        else g.fillRect(x + 3, y, 1.5, 8);
      }
    // border bands
    const band = (inset: number, w: number, col: string) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.strokeRect(inset, inset, 512 - inset * 2, 512 - inset * 2);
    };
    band(30, 18, "rgba(92,62,36,0.75)");
    band(52, 5, "rgba(236,222,196,0.8)");
    band(64, 3, "rgba(92,62,36,0.55)");
    // fringe
    g.strokeStyle = "rgba(230,214,184,0.9)";
    g.lineWidth = 2;
    for (let x = 6; x < 506; x += 6) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 3, 14); g.stroke();
      g.beginPath(); g.moveTo(x, 512); g.lineTo(x + (r() - 0.5) * 3, 498); g.stroke();
    }
  }));
}

/** Neon words (warm amber by default) on a transparent canvas. */
export function neonWordTexture(text: string, color = "#FFB86A", sub?: string) {
  return canvasTex(1024, 320, (g) => {
    g.textAlign = "center";
    g.textBaseline = "middle";
    // shrink the type until the word fits inside the sign with room for the glow
    let size = 150;
    do {
      g.font = `600 ${size}px Georgia, 'Times New Roman', serif`;
      size -= 6;
    } while (g.measureText(text).width > 900 && size > 40);
    for (const [blur, alpha] of [[40, 0.55], [18, 0.8], [6, 1]] as const) {
      g.shadowColor = color;
      g.shadowBlur = blur;
      g.globalAlpha = alpha;
      g.strokeStyle = color;
      g.lineWidth = 9;
      g.strokeText(text, 512, sub ? 130 : 165);
    }
    g.globalAlpha = 1;
    g.shadowBlur = 8;
    g.strokeStyle = "#FFF6E6";
    g.lineWidth = 3.5;
    g.strokeText(text, 512, sub ? 130 : 165);
    if (sub) {
      g.font = "500 64px Georgia, serif";
      g.shadowBlur = 16;
      g.fillStyle = color;
      g.fillText(sub, 512, 255);
    }
  });
}

/** Small abstract / botanical prints for the frames on the shelves. */
function artTexture(seed: number) {
  return canvasTex(128, 160, (g) => {
    const r = rand(seed);
    const bgs = ["#F3EBDD", "#E9DCC6", "#DCE5D6", "#F1DCD4"];
    g.fillStyle = bgs[seed % bgs.length];
    g.fillRect(0, 0, 128, 160);
    const cols = ["#C27A55", "#6F7A48", "#E2B45E", "#9FB8CC", "#8B5E3C", "#E6B4AA"];
    if (seed % 2) {
      // arches + sun
      g.fillStyle = cols[seed % cols.length];
      g.beginPath(); g.arc(64, 120, 44, Math.PI, 0); g.fill();
      g.fillStyle = cols[(seed + 2) % cols.length];
      g.beginPath(); g.arc(64, 60, 18, 0, Math.PI * 2); g.fill();
    } else {
      // leaf sprig
      g.strokeStyle = "#5E6E45"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(64, 140); g.quadraticCurveTo(60, 80, 70, 24); g.stroke();
      g.fillStyle = "#6F7A48";
      for (let i = 0; i < 7; i++) {
        const y = 128 - i * 15, s = i % 2 ? 1 : -1;
        g.beginPath(); g.ellipse(64 + s * 14, y, 14, 6, s * 0.6, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.03})`;
    g.fillRect(0, 0, 128, 160);
  });
}

/** POS tablet screen — a soft warm order UI. */
function posTexture() {
  return canvasTex(256, 176, (g) => {
    g.fillStyle = "#FBF6EE"; g.fillRect(0, 0, 256, 176);
    g.fillStyle = "#4A332A"; g.fillRect(0, 0, 256, 26);
    g.fillStyle = "#F5F0E8"; g.font = "600 14px sans-serif"; g.fillText("MEW CAFÉ  ·  order", 10, 18);
    const tones = ["#D9C6A5", "#A9BFA0", "#E6B4AA", "#E2B45E", "#C9B6E4", "#9FB8CC"];
    for (let i = 0; i < 6; i++) {
      g.fillStyle = tones[i];
      g.fillRect(10 + (i % 3) * 58, 36 + Math.floor(i / 3) * 58, 50, 50);
    }
    g.fillStyle = "#EFE6D8"; g.fillRect(186, 36, 60, 130);
    g.fillStyle = "#4A332A"; g.fillRect(190, 146, 52, 16);
  });
}

// ── grounding ────────────────────────────────────────────────────────────────

/** Soft ambient-occlusion pool on the floor under furniture. */
export function SoftShadow({ p, s, y = 0.01, opacity = 0.85 }: { p: [number, number]; s: [number, number]; y?: number; opacity?: number }) {
  return (
    <mesh position={[p[0], y, p[1]]} rotation-x={-Math.PI / 2} renderOrder={2}>
      <planeGeometry args={s} />
      <meshBasicMaterial map={blobTex()} transparent depthWrite={false} opacity={opacity} />
    </mesh>
  );
}

// ── seating ──────────────────────────────────────────────────────────────────

/** Bentwood café chair: splayed birch legs, curved back band, plump cushion. Faces +z. */
export function CafeChair({ p, rotY = 0, tone = "olive" }: { p: V3; rotY?: number; tone?: "olive" | "cream" }) {
  const m = mats();
  const f = fm();
  const cushion = tone === "olive" ? f.olive : f.cream;
  return (
    <group position={p} rotation-y={rotY}>
      <RoundedBox args={[0.44, 0.035, 0.42]} radius={0.015} smoothness={2} position={[0, 0.45, 0]} material={m.birch} castShadow />
      <RoundedBox args={[0.41, 0.06, 0.39]} radius={0.028} smoothness={3} position={[0, 0.495, 0.01]} material={cushion} castShadow />
      {/* front legs, splayed slightly */}
      {[-1, 1].map((sx) => (
        <mesh key={`f${sx}`} position={[sx * 0.18, 0.22, 0.17]} rotation={[0.06, 0, sx * -0.06]} material={m.birch} castShadow>
          <cylinderGeometry args={[0.016, 0.012, 0.45, 8]} />
        </mesh>
      ))}
      {/* back legs run up into the back posts */}
      {[-1, 1].map((sx) => (
        <mesh key={`b${sx}`} position={[sx * 0.18, 0.43, -0.18]} rotation={[-0.09, 0, sx * -0.05]} material={m.birch} castShadow>
          <cylinderGeometry args={[0.016, 0.012, 0.88, 8]} />
        </mesh>
      ))}
      {/* curved back band + lower rail (bent birch) */}
      <mesh position={[0, 0.82, 0.03]} rotation={[Math.PI / 2, 0, -Math.PI / 2 - 0.85]} scale={[1, 1, 4.2]} material={m.birch} castShadow>
        <torusGeometry args={[0.24, 0.012, 6, 24, 1.7]} />
      </mesh>
      <mesh position={[0, 0.66, 0.03]} rotation={[Math.PI / 2, 0, -Math.PI / 2 - 0.8]} material={m.birch}>
        <torusGeometry args={[0.235, 0.009, 6, 20, 1.6]} />
      </mesh>
      {tone === "olive" && (
        <RoundedBox args={[0.34, 0.16, 0.04]} radius={0.02} smoothness={2} position={[0, 0.76, -0.185]} rotation-x={-0.12} material={cushion} />
      )}
      {/* stretcher ring between the legs */}
      <mesh position-y={0.17} rotation-x={Math.PI / 2} material={m.birch}>
        <torusGeometry args={[0.2, 0.007, 5, 24]} />
      </mesh>
    </group>
  );
}

/** Birch table, round (pedestal) or rectangular (tapered legs), with a soft shadow pool. */
export function CafeTable({ p, shape = "round", r = 0.36, w = 0.9, d = 1.2 }: { p: V3; shape?: "round" | "rect"; r?: number; w?: number; d?: number }) {
  const m = mats();
  return (
    <group position={p}>
      {shape === "round" ? (
        <>
          <mesh position-y={0.74} material={m.tableTop} castShadow receiveShadow>
            <cylinderGeometry args={[r, r - 0.01, 0.035, 40]} />
          </mesh>
          <mesh position-y={0.715} material={m.birch}>
            <cylinderGeometry args={[r - 0.02, r - 0.04, 0.02, 32]} />
          </mesh>
          <mesh position-y={0.37} material={m.birch} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 0.7, 12]} />
          </mesh>
          {[0, Math.PI / 2].map((a) => (
            <RoundedBox key={a} args={[0.52, 0.035, 0.06]} radius={0.012} smoothness={2} position-y={0.02} rotation-y={a} material={m.birch} castShadow />
          ))}
        </>
      ) : (
        <>
          <RoundedBox args={[w, 0.04, d]} radius={0.018} smoothness={3} position-y={0.75} material={m.tableTop} castShadow receiveShadow />
          <Box p={[0, 0.715, 0]} s={[w - 0.1, 0.05, d - 0.1]} m={m.birch} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
            <mesh key={`${sx}${sz}`} position={[sx * (w / 2 - 0.08), 0.36, sz * (d / 2 - 0.08)]} rotation={[sz * 0.04, 0, -sx * 0.04]} material={m.birch} castShadow>
              <cylinderGeometry args={[0.024, 0.016, 0.72, 8]} />
            </mesh>
          ))}
        </>
      )}
      <SoftShadow p={[0, 0]} s={shape === "round" ? [r * 3.6, r * 3.6] : [w * 1.9, d * 1.5]} y={0.014} />
    </group>
  );
}

// ── tabletop ─────────────────────────────────────────────────────────────────

/** Cup on saucer (optionally a plate with a pastry beside it). Sits on a tabletop at y = 0. */
export function PlaceSetting({ p, rotY = 0, tone = 0, plate = true }: { p: V3; rotY?: number; tone?: number; plate?: boolean }) {
  const f = fm();
  const cupMat = [f.ceramic, f.ceramicSage, f.ceramicBlush, f.ceramicSky, f.ceramicHoney][tone % 5];
  return (
    <group position={p} rotation-y={rotY}>
      <mesh position-y={0.006} material={f.ceramic} castShadow>
        <cylinderGeometry args={[0.075, 0.06, 0.012, 28]} />
      </mesh>
      <mesh position-y={0.052} material={cupMat} castShadow>
        <cylinderGeometry args={[0.042, 0.032, 0.08, 24]} />
      </mesh>
      <mesh position-y={0.088} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.038, 20]} />
        <meshStandardMaterial color={tone % 2 ? "#7E9A54" : "#7A4A2E"} roughness={0.3} />
      </mesh>
      <mesh position={[0.05, 0.055, 0]} rotation-z={Math.PI / 2} material={cupMat}>
        <torusGeometry args={[0.02, 0.005, 6, 12]} />
      </mesh>
      {plate && (
        <group position={[-0.16, 0, 0.04]}>
          <mesh position-y={0.006} material={f.ceramic} castShadow>
            <cylinderGeometry args={[0.1, 0.085, 0.012, 32]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation={[0, 0.5, 0]} scale={[1.3, 0.75, 0.9]} material={tone % 2 ? f.cakeMatcha : f.pastry} castShadow>
            <sphereGeometry args={[0.035, 14, 10]} />
          </mesh>
          <mesh position={[0.06, 0.016, 0.03]} rotation-z={Math.PI / 2} material={f.chrome}>
            <cylinderGeometry args={[0.003, 0.003, 0.11, 5]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** Folded tent-card menu. */
export function MenuTent({ p, rotY = 0 }: { p: V3; rotY?: number }) {
  const f = fm();
  return (
    <group position={p} rotation-y={rotY}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.05, s * 0.016]} rotation-x={s * 0.32} material={f.paper} castShadow>
          <boxGeometry args={[0.1, 0.1, 0.002]} />
        </mesh>
      ))}
      <mesh position={[0, 0.06, 0.035]} rotation-x={0.32}>
        <planeGeometry args={[0.06, 0.012]} />
        <meshBasicMaterial color="#8B5E3C" />
      </mesh>
    </group>
  );
}

/** Linen runner + bud vase + settings + menu, for a table whose top is at `top`. */
export function DressTable({
  p,
  top = 0.77,
  length = 1.2,
  axis = "z",
  seats = [],
  vases = [0],
  menu = true,
  runner = true,
}: {
  p: V3;
  top?: number;
  length?: number;
  axis?: "x" | "z";
  /** offsets along the table axis + which side (−1 / +1) for each place setting */
  seats?: { at: number; side: -1 | 1; tone?: number; plate?: boolean }[];
  vases?: number[];
  menu?: boolean;
  runner?: boolean;
}) {
  const m = mats();
  const along = (a: number, across = 0): V3 => (axis === "z" ? [across, top, a] : [a, top, across]);
  return (
    <group position={p}>
      {runner && (
        <mesh position={[0, top + 0.002, 0]} rotation={[-Math.PI / 2, 0, axis === "x" ? Math.PI / 2 : 0]} material={m.linen} receiveShadow>
          <planeGeometry args={[0.3, length]} />
        </mesh>
      )}
      {vases.map((a) => (
        <BudVase key={a} position={along(a)} />
      ))}
      {seats.map((s, i) => (
        <PlaceSetting
          key={i}
          p={along(s.at, s.side * 0.26)}
          rotY={axis === "z" ? (s.side > 0 ? -Math.PI / 2 : Math.PI / 2) : s.side > 0 ? 0 : Math.PI}
          tone={s.tone ?? i}
          plate={s.plate ?? i % 2 === 0}
        />
      ))}
      {menu && <MenuTent p={along((vases[0] ?? 0) + 0.14)} rotY={axis === "z" ? Math.PI / 2 : 0} />}
    </group>
  );
}

// ── the coffee bar ───────────────────────────────────────────────────────────

/** Two-group espresso machine with cups warming on top. Faces +z, base at y = 0. */
export function EspressoMachine({ p }: { p: V3 }) {
  const f = fm();
  return (
    <group position={p}>
      <RoundedBox args={[0.76, 0.42, 0.5]} radius={0.03} smoothness={3} position-y={0.23} material={f.brushed} castShadow />
      <RoundedBox args={[0.74, 0.16, 0.02]} radius={0.008} smoothness={2} position={[0, 0.34, 0.251]} material={f.chrome} />
      <Box p={[0, 0.455, 0]} s={[0.7, 0.012, 0.44]} m={f.chrome} />
      {/* cups warming on top */}
      {[-0.22, -0.08, 0.06, 0.2].map((x, i) => (
        <mesh key={x} position={[x, 0.5, (i % 2) * 0.08 - 0.04]} material={f.ceramic} castShadow>
          <cylinderGeometry args={[0.04, 0.032, 0.07, 18]} />
        </mesh>
      ))}
      {/* group heads + portafilters */}
      {[-0.17, 0.17].map((x) => (
        <group key={x} position={[x, 0.2, 0.27]}>
          <mesh material={f.chrome}>
            <cylinderGeometry args={[0.05, 0.045, 0.06, 20]} />
          </mesh>
          <mesh position-y={-0.045} material={f.chrome}>
            <cylinderGeometry args={[0.042, 0.035, 0.035, 20]} />
          </mesh>
          <mesh position={[0, -0.05, 0.1]} rotation-x={Math.PI / 2 - 0.15} material={f.blackGloss} castShadow>
            <cylinderGeometry args={[0.014, 0.017, 0.15, 10]} />
          </mesh>
          {/* espresso cup under the group */}
          <mesh position={[0, -0.155, 0.01]} material={f.ceramic}>
            <cylinderGeometry args={[0.028, 0.022, 0.045, 14]} />
          </mesh>
        </group>
      ))}
      {/* gauges */}
      {[-0.09, 0.09].map((x) => (
        <group key={x} position={[x, 0.36, 0.262]} rotation-x={Math.PI / 2}>
          <mesh material={f.chrome}>
            <cylinderGeometry args={[0.03, 0.03, 0.01, 20]} />
          </mesh>
          <mesh position-y={0.006}>
            <cylinderGeometry args={[0.024, 0.024, 0.004, 20]} />
            <meshStandardMaterial color="#FBF6EC" roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* drip tray + steam wands */}
      <Box p={[0, 0.03, 0.28]} s={[0.66, 0.035, 0.12]} m={f.chrome} />
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 0.18, 0.27]} rotation={[0.25, 0, x > 0 ? -0.35 : 0.35]} material={f.chrome}>
          <cylinderGeometry args={[0.006, 0.006, 0.2, 6]} />
        </mesh>
      ))}
      <Box p={[0, 0.07, 0.252]} s={[0.24, 0.035, 0.004]} m={f.blackGloss} />
    </group>
  );
}

/** Burr grinder with a bean hopper. */
export function Grinder({ p, rotY = 0 }: { p: V3; rotY?: number }) {
  const f = fm();
  return (
    <group position={p} rotation-y={rotY}>
      <RoundedBox args={[0.16, 0.06, 0.2]} radius={0.015} smoothness={2} position-y={0.03} material={f.black} castShadow />
      <mesh position-y={0.17} material={f.black} castShadow>
        <cylinderGeometry args={[0.06, 0.068, 0.22, 20]} />
      </mesh>
      <mesh position={[0, 0.12, 0.07]} rotation-x={Math.PI / 2} material={f.chrome}>
        <cylinderGeometry args={[0.012, 0.012, 0.05, 8]} />
      </mesh>
      <mesh position-y={0.36} material={f.glass}>
        <cylinderGeometry args={[0.075, 0.035, 0.17, 20, 1, true]} />
      </mesh>
      <mesh position-y={0.33} material={f.beans}>
        <cylinderGeometry args={[0.06, 0.033, 0.1, 18]} />
      </mesh>
      <mesh position-y={0.455} material={f.black}>
        <cylinderGeometry args={[0.078, 0.078, 0.02, 20]} />
      </mesh>
    </group>
  );
}

/** Lit glass pastry case with cakes, croissants, cookies and macarons. Faces +z. */
export function PastryCase({ p, w = 1.1 }: { p: V3; w?: number }) {
  const m = mats();
  const f = fm();
  const d = 0.46, h = 0.44;
  const cakes = [f.cake, f.cakeMatcha, f.cakeBerry, f.cakeChoc];
  return (
    <group position={p}>
      <Box p={[0, 0.05, 0]} s={[w, 0.1, d]} m={m.darkWood} />
      {/* glass: front (sloped), top, sides, back */}
      <mesh position={[0, 0.1 + h / 2, d / 2 - 0.04]} rotation-x={-0.18} material={f.glass}>
        <planeGeometry args={[w - 0.02, h + 0.02]} />
      </mesh>
      <mesh position={[0, 0.1 + h, -0.02]} rotation-x={-Math.PI / 2} material={f.glass}>
        <planeGeometry args={[w - 0.02, d - 0.06]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - 0.01), 0.1 + h / 2, 0]} rotation-y={Math.PI / 2} material={f.glass}>
          <planeGeometry args={[d, h]} />
        </mesh>
      ))}
      <Box p={[0, 0.1 + h + 0.012, -0.02]} s={[w + 0.02, 0.024, d - 0.02]} m={m.darkWood} />
      {/* warm strip light under the lid */}
      <Box p={[0, 0.1 + h - 0.012, -0.05]} s={[w - 0.12, 0.01, 0.03]} m={f.caseLight} />
      {/* two glass shelves */}
      {[0.12, 0.33].map((y) => (
        <mesh key={y} position={[0, y, -0.02]} rotation-x={-Math.PI / 2} material={f.glass}>
          <planeGeometry args={[w - 0.04, d - 0.08]} />
        </mesh>
      ))}
      {/* lower shelf: whole cakes */}
      {[-0.36, -0.12, 0.12, 0.36].map((x, i) => (
        <group key={x} position={[x * (w / 1.1), 0.12, -0.02]}>
          <mesh position-y={0.012} material={f.ceramic}>
            <cylinderGeometry args={[0.085, 0.085, 0.01, 24]} />
          </mesh>
          <mesh position-y={0.06} material={cakes[i]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.09, 24, 1, false, 0, Math.PI * 1.65]} />
          </mesh>
          <mesh position={[0.02, 0.112, 0.02]} material={f.berry}>
            <sphereGeometry args={[0.012, 8, 6]} />
          </mesh>
        </group>
      ))}
      {/* upper shelf: croissants, cookies, macarons */}
      {[-0.38, -0.24].map((x) => (
        <mesh key={x} position={[x * (w / 1.1), 0.355, -0.02]} rotation={[Math.PI / 2, 0, 0.4]} scale={[1, 1, 0.8]} material={f.pastry} castShadow>
          <torusGeometry args={[0.04, 0.02, 8, 14, Math.PI * 1.2]} />
        </mesh>
      ))}
      {[-0.06, 0.04, 0.14].map((x, i) => (
        <mesh key={x} position={[x * (w / 1.1), 0.345 + i * 0.008, -0.04 + i * 0.02]} material={f.cookie} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.012, 16]} />
        </mesh>
      ))}
      {["#E6B4AA", "#A6C27E", "#F2DDA4", "#C9B6E4", "#E6B4AA", "#A6C27E"].map((c, i) => (
        <mesh key={i} position={[(0.27 + (i % 3) * 0.06) * (w / 1.1), 0.352, -0.07 + Math.floor(i / 3) * 0.08]} scale={[1, 0.62, 1]}>
          <sphereGeometry args={[0.024, 12, 8]} />
          <meshStandardMaterial color={c} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Stack of ceramic cups on saucers. */
export function CupStack({ p, n = 4, tone = 0 }: { p: V3; n?: number; tone?: number }) {
  const f = fm();
  const mat = [f.ceramic, f.ceramicSage, f.ceramicCharcoal, f.ceramicBlush][tone % 4];
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position-y={0.04 + i * 0.05} material={mat} castShadow>
          <cylinderGeometry args={[0.045, 0.034, 0.08, 20]} />
        </mesh>
      ))}
    </group>
  );
}

/** Row of syrup bottles with pumps. */
export function SyrupBottles({ p, rotY = 0 }: { p: V3; rotY?: number }) {
  const f = fm();
  const cols = ["#8C4A1E", "#C9852E", "#6B2A2A", "#E3C79A", "#7A8F3A"];
  return (
    <group position={p} rotation-y={rotY}>
      {cols.map((c, i) => (
        <group key={c} position={[i * 0.085 - 0.17, 0, (i % 2) * 0.04]}>
          <mesh position-y={0.11}>
            <cylinderGeometry args={[0.032, 0.032, 0.22, 16]} />
            <meshStandardMaterial color={c} roughness={0.12} metalness={0.1} transparent opacity={0.88} />
          </mesh>
          <mesh position-y={0.11} material={f.paper}>
            <cylinderGeometry args={[0.0325, 0.0325, 0.07, 16, 1, true]} />
          </mesh>
          <mesh position-y={0.25} material={f.black}>
            <cylinderGeometry args={[0.012, 0.022, 0.06, 10]} />
          </mesh>
          <mesh position={[0.02, 0.285, 0]} rotation-z={Math.PI / 2} material={f.black}>
            <cylinderGeometry args={[0.006, 0.006, 0.05, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Small POS tablet on a stand, screen toward the customer side (+z). */
export function PosTablet({ p, rotY = 0 }: { p: V3; rotY?: number }) {
  const f = fm();
  const screen = useMemo(() => posTexture(), []);
  return (
    <group position={p} rotation-y={rotY}>
      <mesh position-y={0.01} material={f.black}>
        <cylinderGeometry args={[0.06, 0.07, 0.02, 20]} />
      </mesh>
      <mesh position={[0, 0.07, -0.01]} rotation-x={-0.25} material={f.black}>
        <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
      </mesh>
      <group position={[0, 0.15, 0.01]} rotation-x={-0.45}>
        <RoundedBox args={[0.25, 0.17, 0.012]} radius={0.006} smoothness={2} material={f.black} castShadow />
        <mesh position-z={0.007}>
          <planeGeometry args={[0.23, 0.155]} />
          <meshStandardMaterial map={screen} emissive="#ffffff" emissiveMap={screen} emissiveIntensity={0.55} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

/** Wooden floating shelf with brass brackets. Long axis along x, front toward +z. */
export function FloatingShelf({ p, w = 1.4 }: { p: V3; w?: number }) {
  const m = mats();
  const f = fm();
  return (
    <group position={p}>
      <RoundedBox args={[w, 0.045, 0.24]} radius={0.01} smoothness={2} material={m.darkWood} castShadow receiveShadow />
      {[-w / 2 + 0.15, w / 2 - 0.15].map((x) => (
        <mesh key={x} position={[x, -0.06, -0.08]} rotation-y={Math.PI / 2} material={f.black}>
          <boxGeometry args={[0.1, 0.1, 0.012]} />
        </mesh>
      ))}
    </group>
  );
}

/** Glass storage jar filled with beans / matcha / tea. */
export function Jar({ p, fill = "beans", h = 0.16 }: { p: V3; fill?: "beans" | "matcha" | "tea"; h?: number }) {
  const f = fm();
  const fillMat = fill === "beans" ? f.beans : fill === "matcha" ? f.matchaPowder : f.kraft;
  return (
    <group position={p}>
      <mesh position-y={h / 2} material={f.glassJar}>
        <cylinderGeometry args={[0.055, 0.055, h, 20, 1, true]} />
      </mesh>
      <mesh position-y={h * 0.36} material={fillMat}>
        <cylinderGeometry args={[0.05, 0.05, h * 0.7, 18]} />
      </mesh>
      <mesh position-y={h + 0.012} material={fill === "matcha" ? f.tinGreen : f.kraft}>
        <cylinderGeometry args={[0.058, 0.058, 0.024, 20]} />
      </mesh>
    </group>
  );
}

/** Matcha / tea tin. */
export function Tin({ p, green = true }: { p: V3; green?: boolean }) {
  const f = fm();
  return (
    <group position={p}>
      <mesh position-y={0.065} material={green ? f.tinGreen : f.tinCream} castShadow>
        <cylinderGeometry args={[0.042, 0.042, 0.13, 20]} />
      </mesh>
      <mesh position-y={0.135} material={green ? f.tinCream : f.tinGreen}>
        <cylinderGeometry args={[0.044, 0.044, 0.025, 20]} />
      </mesh>
      <mesh position={[0, 0.07, 0.043]}>
        <planeGeometry args={[0.05, 0.035]} />
        <meshStandardMaterial color="#F8F2E7" roughness={0.9} />
      </mesh>
    </group>
  );
}

/** Mug with a handle. */
export function Mug({ p, tone = 0, rotY = 0 }: { p: V3; tone?: number; rotY?: number }) {
  const f = fm();
  const mat = [f.ceramic, f.ceramicSage, f.ceramicBlush, f.ceramicCharcoal, f.ceramicSky, f.ceramicHoney][tone % 6];
  return (
    <group position={p} rotation-y={rotY}>
      <mesh position-y={0.05} material={mat} castShadow>
        <cylinderGeometry args={[0.042, 0.04, 0.1, 20]} />
      </mesh>
      <mesh position={[0.05, 0.05, 0]} rotation-z={Math.PI / 2} material={mat}>
        <torusGeometry args={[0.026, 0.007, 6, 12]} />
      </mesh>
    </group>
  );
}

/** Little potted succulent rosette. */
export function Succulent({ p, s = 1, pink = false }: { p: V3; s?: number; pink?: boolean }) {
  const m = mats();
  const f = fm();
  const petals = useMemo(() => {
    const out: { a: number; tilt: number; r: number }[] = [];
    for (let ring = 0; ring < 3; ring++)
      for (let i = 0; i < 7 - ring; i++) out.push({ a: (i / (7 - ring)) * Math.PI * 2 + ring * 0.4, tilt: 1.1 - ring * 0.35, r: 0.028 - ring * 0.008 });
    return out;
  }, []);
  return (
    <group position={p} scale={s}>
      <mesh position-y={0.04} material={m.terracotta} castShadow>
        <cylinderGeometry args={[0.055, 0.042, 0.08, 18]} />
      </mesh>
      <mesh position-y={0.079} material={f.soil}>
        <cylinderGeometry args={[0.05, 0.05, 0.005, 16]} />
      </mesh>
      {petals.map((pt, i) => (
        <group key={i} position={[Math.cos(pt.a) * pt.r, 0.1, Math.sin(pt.a) * pt.r]} rotation={[0, -pt.a, 0]}>
          <group rotation-z={-pt.tilt}>
            <mesh position-y={0.02} material={pink && i % 3 === 0 ? f.succulentPink : f.succulent}>
              <coneGeometry args={[0.012, 0.045, 6]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/** Ceramic pitcher (lathe). */
export function Pitcher({ p, tone = 0 }: { p: V3; tone?: number }) {
  const f = fm();
  const geo = useMemo(() => {
    const pts = [[0, 0], [0.045, 0], [0.055, 0.03], [0.058, 0.08], [0.045, 0.14], [0.04, 0.18], [0.05, 0.2]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 24);
  }, []);
  const mat = [f.ceramic, f.ceramicSage, f.ceramicSky][tone % 3];
  return (
    <group position={p}>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh position={[0.055, 0.11, 0]} rotation-z={Math.PI / 2} scale={[1.4, 1, 1]} material={mat}>
        <torusGeometry args={[0.035, 0.007, 6, 14, Math.PI]} />
      </mesh>
    </group>
  );
}

/** A few books, standing or stacked. Long axis of the row is x. */
export function Books({ p, n = 5, lying = false, seed = 1, rotY = 0 }: { p: V3; n?: number; lying?: boolean; seed?: number; rotY?: number }) {
  const r = useMemo(() => rand(seed), [seed]);
  const books = useMemo(() => {
    const cols = ["#8B5E3C", "#6F7A48", "#C27A55", "#E2D2B4", "#4A6A78", "#B5585C", "#D9B66A", "#3E3A36"];
    let x = 0;
    return Array.from({ length: n }, () => {
      const t = 0.025 + r() * 0.02, h = 0.16 + r() * 0.06, d = 0.11 + r() * 0.03;
      const b = { x: x + t / 2, t, h, d, c: cols[Math.floor(r() * cols.length)] };
      x += t + 0.002;
      return b;
    });
  }, [n, r]);
  return (
    <group position={p} rotation-y={rotY}>
      {books.map((b, i) =>
        lying ? (
          <mesh key={i} position={[0, b.t / 2 + books.slice(0, i).reduce((a, c) => a + c.t, 0), 0]} rotation-y={(i % 3) * 0.08} castShadow>
            <boxGeometry args={[b.h, b.t, b.d]} />
            <meshStandardMaterial color={b.c} roughness={0.8} />
          </mesh>
        ) : (
          <mesh key={i} position={[b.x, b.h / 2, 0]} rotation-z={i === n - 1 ? -0.22 : 0} castShadow>
            <boxGeometry args={[b.t, b.h, b.d]} />
            <meshStandardMaterial color={b.c} roughness={0.8} />
          </mesh>
        ),
      )}
    </group>
  );
}

/** Small framed print leaning back. Faces +z. */
export function FramedArt({ p, seed = 1, w = 0.16, h = 0.2, rotY = 0 }: { p: V3; seed?: number; w?: number; h?: number; rotY?: number }) {
  const m = mats();
  const art = useMemo(() => artTexture(seed), [seed]);
  return (
    <group position={p} rotation-y={rotY}>
      <group rotation-x={-0.12} position-y={h / 2}>
        <Box p={[0, 0, 0]} s={[w, h, 0.015]} m={seed % 2 ? m.darkWood : m.birch} />
        <mesh position-z={0.009}>
          <planeGeometry args={[w - 0.03, h - 0.03]} />
          <meshStandardMaterial map={art} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

/** Round-bellied teapot. */
export function Teapot({ p, tone = 0, rotY = 0 }: { p: V3; tone?: number; rotY?: number }) {
  const f = fm();
  const mat = [f.ceramicSage, f.ceramic, f.ceramicSky, f.ceramicHoney][tone % 4];
  return (
    <group position={p} rotation-y={rotY}>
      <mesh position-y={0.07} scale={[1, 0.8, 1]} material={mat} castShadow>
        <sphereGeometry args={[0.08, 22, 16]} />
      </mesh>
      <mesh position={[0.085, 0.09, 0]} rotation-z={-0.9} material={mat}>
        <cylinderGeometry args={[0.008, 0.016, 0.08, 8]} />
      </mesh>
      <mesh position={[-0.085, 0.08, 0]} rotation-z={Math.PI / 2} material={mat}>
        <torusGeometry args={[0.032, 0.007, 6, 14, Math.PI]} />
      </mesh>
      <mesh position-y={0.135} material={mat}>
        <sphereGeometry args={[0.035, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position-y={0.17} material={mat}>
        <sphereGeometry args={[0.01, 8, 6]} />
      </mesh>
    </group>
  );
}

/** Small pot whose leaves trail over the edge and down (pothos). `down` is the trailing direction. */
export function TrailingPlant({ p, len = 0.5, seed = 1, out = [0, 0, 0.12] as V3 }: { p: V3; len?: number; seed?: number; out?: V3 }) {
  const m = mats();
  const leaves = useMemo<LeafT[]>(
    () => [
      ...vine([0, 0.1, 0], [out[0], 0.06, out[2]], 6, seed, 0.06),
      ...vine([out[0] * 0.8, 0.08, out[2] * 0.8], [out[0] * 1.2, 0.08 - len, out[2] * 1.2], 16, seed + 7, 0.07),
      ...vine([-out[0] * 0.3, 0.09, out[2] * 0.4], [out[0] * 0.6, 0.06 - len * 0.6, out[2] * 1.4], 10, seed + 13, 0.06),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [len, seed, out[0], out[2]],
  );
  return (
    <group position={p}>
      <mesh position-y={0.045} material={m.terracotta} castShadow>
        <cylinderGeometry args={[0.06, 0.045, 0.09, 18]} />
      </mesh>
      <Leaves items={leaves} />
    </group>
  );
}

/** Catenary string of tiny warm fairy lights between two points. */
export function FairyLights({ from, to, sag = 0.18, count = 36 }: { from: V3; to: V3; sag?: number; count?: number }) {
  const f = fm();
  const ref = useRef<THREE.InstancedMesh>(null);
  const key = `${from.join()}|${to.join()}`;
  const curve = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    return new THREE.QuadraticBezierCurve3(a, mid, b);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, sag]);
  const wire = useMemo(() => new THREE.TubeGeometry(curve, 40, 0.0025, 4, false), [curve]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      curve.getPoint((i + 0.5) / count, o.position);
      o.position.y -= 0.012;
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [curve, count]);
  return (
    <group>
      <mesh geometry={wire}>
        <meshBasicMaterial color="#3A2A1F" />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} material={f.fairy}>
        <sphereGeometry args={[0.012, 8, 6]} />
      </instancedMesh>
    </group>
  );
}

// ── composed areas ───────────────────────────────────────────────────────────

/**
 * The coffee bar along the back wall: wooden counter with slatted front, all the
 * equipment on top, floating shelves either side of the menu board, neon above,
 * and a beam framing the opening with ivy, pothos, fairy lights and bulbs.
 * The counter front faces the room (+z).
 */
export function CoffeeBar({ neon }: { neon: THREE.Texture }) {
  const m = mats();
  const CZ = -10.35; // counter centre line
  const TOP = 1.1; // worktop height
  const front = CZ + 0.34;

  const canopy = useMemo<LeafT[]>(() => {
    const out: LeafT[] = [];
    out.push(...vine([-2.65, 2.92, -9.72], [2.65, 2.92, -9.72], 120, 9001, 0.14));
    // trailing strands at the ends + a few short ones in between
    out.push(...vine([-2.55, 2.88, -9.7], [-2.6, 1.55, -9.66], 40, 9011, 0.1));
    out.push(...vine([2.55, 2.88, -9.7], [2.62, 1.4, -9.66], 44, 9021, 0.1));
    [-1.7, -0.9, 0.3, 1.2, 2.0].forEach((x, i) => out.push(...vine([x, 2.88, -9.7], [x + 0.06, 2.45 - (i % 3) * 0.14, -9.66], 10, 9031 + i, 0.07)));
    return out;
  }, []);

  return (
    <group>
      {/* counter: birch body, dark slatted front, thick wooden worktop */}
      <Box p={[0, 0.53, CZ]} s={[4.7, 1.06, 0.6]} m={m.birch} />
      {Array.from({ length: 30 }, (_, i) => (
        <Box key={i} p={[-2.32 + i * 0.16, 0.53, front + 0.012]} s={[0.12, 0.98, 0.02]} m={m.darkWood} />
      ))}
      <Box p={[0, 0.04, front + 0.01]} s={[4.7, 0.08, 0.05]} m={m.darkWood} />
      <RoundedBox args={[4.9, 0.07, 0.74]} radius={0.015} smoothness={2} position={[0, TOP - 0.035, CZ + 0.02]} material={m.tableTop} castShadow receiveShadow />
      <SoftShadow p={[0, front + 0.1]} s={[5.4, 0.7]} y={0.012} opacity={0.7} />

      {/* on the worktop (left → right as seen from the room) */}
      <CupStack p={[-2.15, TOP, CZ - 0.12]} n={5} tone={0} />
      <CupStack p={[-2.02, TOP, CZ + 0.02]} n={3} tone={1} />
      <EspressoMachine p={[-1.35, TOP, CZ - 0.06]} />
      <Grinder p={[-0.6, TOP, CZ - 0.1]} />
      <Grinder p={[-0.38, TOP, CZ - 0.12]} rotY={-0.2} />
      <Mug p={[-0.15, TOP, CZ + 0.15]} tone={2} />
      <PosTablet p={[0.18, TOP, CZ + 0.14]} />
      <PastryCase p={[1.05, TOP, CZ - 0.02]} w={1.1} />
      <SyrupBottles p={[2.12, TOP, CZ - 0.12]} />
      <Succulent p={[2.25, TOP, CZ + 0.18]} s={1.2} />

      {/* floating shelves either side of the menu board */}
      {[-3.15, 3.15].map((x, side) => (
        <group key={x}>
          {[1.45, 1.9, 2.35].map((y, row) => (
            <group key={y}>
              <FloatingShelf p={[x, y, -10.86]} w={1.45} />
              {row === 0 && (
                <>
                  <Jar p={[x - 0.52, y + 0.022, -10.86]} fill="beans" />
                  <Jar p={[x - 0.38, y + 0.022, -10.86]} fill="beans" h={0.2} />
                  <Jar p={[x - 0.24, y + 0.022, -10.86]} fill={side ? "tea" : "matcha"} />
                  <Tin p={[x + 0.05, y + 0.022, -10.86]} />
                  <Tin p={[x + 0.16, y + 0.022, -10.86]} green={false} />
                  <Tin p={[x + 0.27, y + 0.022, -10.86]} />
                  <Books p={[x + 0.4, y + 0.022, -10.86]} n={4} seed={side * 5 + 3} />
                </>
              )}
              {row === 1 && (
                <>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Mug key={i} p={[x - 0.52 + i * 0.13, y + 0.022, -10.86]} tone={i + side} rotY={0.4} />
                  ))}
                  <Teapot p={[x + 0.25, y + 0.022, -10.86]} tone={side} />
                  <Succulent p={[x + 0.5, y + 0.022, -10.86]} pink={!!side} />
                </>
              )}
              {row === 2 && (
                <>
                  <TrailingPlant p={[x - 0.45, y + 0.022, -10.86]} len={0.55} seed={300 + side} />
                  <FramedArt p={[x - 0.12, y + 0.022, -10.9]} seed={side + 2} w={0.2} h={0.26} />
                  <Pitcher p={[x + 0.18, y + 0.022, -10.86]} tone={side} />
                  <Jar p={[x + 0.4, y + 0.022, -10.86]} fill="tea" h={0.13} />
                </>
              )}
            </group>
          ))}
        </group>
      ))}

      {/* warm neon over the left shelves */}
      <mesh position={[-3.15, 2.86, -10.96]}>
        <planeGeometry args={[1.5, 0.47]} />
        <meshBasicMaterial map={neon} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight position={[-3.15, 2.8, -10.5]} color="#FFB060" intensity={2.2} distance={3} decay={2} />

      {/* beam framing the bar opening: ivy + pothos, fairy lights, bulbs */}
      <Box p={[0, 2.98, -9.72]} s={[5.4, 0.12, 0.14]} m={m.beam} />
      {[-2.7, 2.7].map((x) => (
        <Box key={x} p={[x, 3.14, -9.72]} s={[0.08, 0.2, 0.08]} m={m.beam} />
      ))}
      <Leaves items={canopy} />
      <FairyLights from={[-2.6, 2.9, -9.64]} to={[0, 2.9, -9.64]} sag={0.2} count={30} />
      <FairyLights from={[0, 2.9, -9.64]} to={[2.6, 2.9, -9.64]} sag={0.2} count={30} />
      {[-1.6, -0.4, 0.8, 1.9].map((x, i) => (
        <EdisonBulb key={x} position={[x, 2.28 + (i % 2) * 0.16, -9.95]} cord={2.98 - 2.28 - (i % 2) * 0.16} phase={i} />
      ))}
    </group>
  );
}

/** Display shelf on the −x wall (above the long table): succulents, pitchers, books. Runs along z. */
export function WallDisplayShelf({ z0, z1, y = 1.98, seed = 1 }: { z0: number; z1: number; y?: number; seed?: number }) {
  const m = mats();
  const len = Math.abs(z1 - z0);
  const zc = (z0 + z1) / 2;
  const X = -4.33;
  const items = useMemo(() => {
    const r = rand(seed);
    const kinds = ["succ", "pitcher", "books", "succ", "jar", "art", "books", "mug"] as const;
    const out: { k: (typeof kinds)[number]; z: number; i: number }[] = [];
    let z = Math.max(z0, z1) - 0.14;
    let i = 0;
    while (z > Math.min(z0, z1) + 0.12) {
      out.push({ k: kinds[(i + Math.floor(r() * 3)) % kinds.length], z, i });
      z -= 0.24 + r() * 0.12;
      i++;
    }
    return out;
  }, [z0, z1, seed]);
  return (
    <group>
      <RoundedBox args={[0.26, 0.04, len]} radius={0.01} smoothness={2} position={[X, y, zc]} material={m.darkWood} castShadow receiveShadow />
      {[Math.max(z0, z1) - 0.2, Math.min(z0, z1) + 0.2].map((z) => (
        <Box key={z} p={[X - 0.04, y - 0.07, z]} s={[0.16, 0.1, 0.014]} m={fm().black} />
      ))}
      {items.map(({ k, z, i }) => {
        const pos: V3 = [X + 0.02, y + 0.02, z];
        switch (k) {
          case "succ":
            return <Succulent key={i} p={pos} s={1.1} pink={i % 2 === 1} />;
          case "pitcher":
            return <Pitcher key={i} p={pos} tone={i} />;
          case "books":
            return <Books key={i} p={[X + 0.02, y + 0.02, z + 0.06]} n={4 + (i % 3)} seed={seed * 10 + i} rotY={Math.PI / 2} />;
          case "jar":
            return <Jar key={i} p={pos} fill={i % 2 ? "tea" : "beans"} h={0.14} />;
          case "art":
            return <FramedArt key={i} p={[X - 0.04, y + 0.02, z]} seed={seed + i} rotY={Math.PI / 2} />;
          default:
            return <Mug key={i} p={pos} tone={i} rotY={Math.PI / 2} />;
        }
      })}
    </group>
  );
}

/** Contents for one cubby (open toward −x). Cell origin = cell floor centre. */
export function CubbyProp({ kind, seed }: { kind: number; seed: number }) {
  switch (kind % 6) {
    case 0:
      return <Teapot p={[-0.02, 0, 0]} tone={seed} rotY={Math.PI / 2 + 0.4} />;
    case 1:
      return <Books p={[0, 0, 0.13]} n={4 + (seed % 3)} seed={seed} rotY={Math.PI / 2} />;
    case 2:
      return <FramedArt p={[0.06, 0, 0]} seed={seed} w={0.17} h={0.21} rotY={-Math.PI / 2} />;
    case 3:
      return <TrailingPlant p={[0, 0, 0]} len={0.34 + (seed % 3) * 0.08} seed={seed} out={[-0.13, 0, 0]} />;
    case 4:
      return (
        <group>
          <Mug p={[-0.02, 0, 0.07]} tone={seed} rotY={Math.PI} />
          <Mug p={[-0.02, 0, -0.07]} tone={seed + 2} rotY={Math.PI} />
        </group>
      );
    default:
      return (
        <group>
          <Books p={[0, 0, 0]} n={3} lying seed={seed} rotY={Math.PI / 2} />
          <Succulent p={[-0.02, 0.09, 0]} s={0.9} pink={seed % 2 === 0} />
        </group>
      );
  }
}
