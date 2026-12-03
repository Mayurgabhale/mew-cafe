import * as THREE from "three";
import { menu, categories } from "@/data/menu";

/* Canvas textures for the café walk-through. Everything is generated at
   runtime (no downloads). Text textures redraw once the web fonts load. */

const cache = new Map<string, THREE.Texture>();

export function rand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvasTexture(
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  opts: { repeat?: boolean; fonts?: string[] } = {},
) {
  if (cache.has(key)) return cache.get(key)!;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (opts.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.fonts?.length && typeof document !== "undefined" && document.fonts) {
    Promise.all(opts.fonts.map((f) => document.fonts.load(f)))
      .then(() => {
        g.clearRect(0, 0, w, h);
        draw(g, w, h);
        t.needsUpdate = true;
      })
      .catch(() => {});
  }
  cache.set(key, t);
  return t;
}

const HAND = '"Gaegu", "Comic Sans MS", cursive';
const SERIF = '"Fraunces Variable", Georgia, serif';
const SANS = '"Manrope Variable", system-ui, sans-serif';

/** Old red brick with light mortar. */
export function brickTexture() {
  return canvasTexture("brick", 512, 512, (g) => {
    const r = rand(41);
    g.fillStyle = "#E6D8C6";
    g.fillRect(0, 0, 512, 512);
    const bh = 32, bw = 64;
    for (let row = 0; row < 16; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let col = -1; col < 9; col++) {
        const x = col * bw + off + 2, y = row * bh + 2;
        const tone = 0.75 + r() * 0.35;
        g.fillStyle = `rgb(${Math.round(168 * tone)},${Math.round(92 * tone)},${Math.round(74 * tone)})`;
        g.fillRect(x, y, bw - 4, bh - 4);
        g.globalAlpha = 0.12;
        g.fillStyle = r() > 0.5 ? "#3a1f16" : "#f2d2bf";
        g.fillRect(x + r() * 40, y + r() * 20, 6 + r() * 14, 3 + r() * 5);
        g.globalAlpha = 1;
      }
    }
  }, { repeat: true });
}

/** Mesh-wired window glass (diamond wire lattice, see-through). */
export function wireGlassTexture() {
  return canvasTexture("wireglass", 256, 256, (g) => {
    g.fillStyle = "rgba(214,228,230,0.22)";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(70,70,70,0.45)";
    g.lineWidth = 1.2;
    for (let i = -256; i < 512; i += 22) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
      g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke();
    }
  }, { repeat: true });
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Exterior neon shop sign: "MEW CAFÉ" in pink tube on a dark plate, with cat ears. */
export function neonSignTexture() {
  return canvasTexture("neon-sign", 1024, 320, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // plate
    roundRect(g, 40, 70, w - 80, h - 110, 90);
    g.fillStyle = "rgba(36,28,24,0.94)";
    g.fill();
    // tube frame + ears
    g.shadowColor = "#FF7FA8";
    g.shadowBlur = 28;
    g.strokeStyle = "#FFC3D6";
    g.lineWidth = 7;
    roundRect(g, 62, 92, w - 124, h - 154, 72);
    g.stroke();
    g.beginPath();
    g.moveTo(360, 92); g.lineTo(392, 30); g.lineTo(424, 92);
    g.moveTo(600, 92); g.lineTo(632, 30); g.lineTo(664, 92);
    g.stroke();
    // text
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 128px ${HAND}`;
    g.shadowBlur = 36;
    g.fillStyle = "#FFF1F5";
    g.fillText("MEW CAFÉ", w / 2, h / 2 + 18);
    g.shadowBlur = 18;
    g.fillText("MEW CAFÉ", w / 2, h / 2 + 18);
    g.shadowBlur = 0;
  }, { fonts: [`700 64px ${HAND}`] });
}

/** Interior neon: a steaming cup with cat ears in a rounded tube. */
export function neonCupTexture() {
  return canvasTexture("neon-cup", 512, 512, (g, w) => {
    g.clearRect(0, 0, w, w);
    g.lineCap = "round";
    g.lineJoin = "round";
    const tube = (color: string, glow: string, path: () => void, width = 9) => {
      g.shadowColor = glow;
      g.shadowBlur = 30;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath(); path(); g.stroke();
      g.shadowBlur = 12;
      g.beginPath(); path(); g.stroke();
    };
    tube("#FFF4C9", "#F2B866", () => g.arc(256, 256, 210, 0, Math.PI * 2));
    tube("#FFD3E2", "#FF7FA8", () => {
      g.moveTo(150, 260); g.lineTo(165, 360); g.quadraticCurveTo(256, 400, 347, 360); g.lineTo(362, 260); g.closePath();
      g.moveTo(362, 285); g.quadraticCurveTo(420, 290, 400, 330); g.quadraticCurveTo(390, 350, 355, 345);
      // ears on the rim
      g.moveTo(190, 260); g.lineTo(205, 228); g.lineTo(222, 260);
      g.moveTo(290, 260); g.lineTo(307, 228); g.lineTo(322, 260);
    });
    tube("#C9F2D8", "#8FB070", () => {
      g.moveTo(215, 205); g.bezierCurveTo(195, 175, 235, 160, 215, 125);
      g.moveTo(256, 205); g.bezierCurveTo(236, 170, 276, 150, 256, 110);
      g.moveTo(297, 205); g.bezierCurveTo(277, 175, 317, 160, 297, 125);
    }, 7);
    g.shadowBlur = 0;
    g.textAlign = "center";
    g.font = `700 46px ${HAND}`;
    g.shadowColor = "#FF7FA8";
    g.shadowBlur = 20;
    g.fillStyle = "#FFF1F5";
    g.fillText("mew", 256, 440);
    g.shadowBlur = 0;
  }, { fonts: [`700 46px ${HAND}`] });
}

/** Wooden OPEN plaque that hangs on the door. */
export function openSignTexture() {
  return canvasTexture("open-sign", 512, 300, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, "#E4BF86");
    grd.addColorStop(1, "#C99659");
    roundRect(g, 6, 6, w - 12, h - 12, 26);
    g.fillStyle = grd;
    g.fill();
    g.strokeStyle = "#9C7040";
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = "#4A332A";
    g.textAlign = "center";
    g.font = `400 44px ${HAND}`;
    g.fillText("어서오세요!", w / 2, 70);
    g.font = `500 112px ${SERIF}`;
    g.fillText("OPEN", w / 2, 180);
    g.fillRect(70, 205, w - 140, 3);
    g.font = `400 38px ${HAND}`;
    g.fillText("영업시간 · hours soon", w / 2, 255);
  }, { fonts: [`400 44px ${HAND}`, `500 64px ${SERIF}`] });
}

/** The menu board behind the counter — drawn from the real menu data. */
export function menuBoardTexture() {
  return canvasTexture("menu-board", 1600, 800, (g, w, h) => {
    g.fillStyle = "#FBF8F2";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#4A332A";
    g.textAlign = "center";
    g.font = `700 72px ${HAND}`;
    g.fillText("오늘의 메뉴 · today's menu", w / 2, 92);
    g.fillRect(w / 2 - 260, 118, 520, 3);

    const cols = categories.filter((c) => ["coffee", "matcha", "korean", "indian"].includes(c.id));
    const colW = w / cols.length;
    cols.forEach((cat, i) => {
      const x = colW * i + colW / 2;
      g.textAlign = "center";
      g.fillStyle = "#8B5E3C";
      g.font = `700 50px ${HAND}`;
      g.fillText(cat.label, x, 200);
      g.font = `400 34px ${HAND}`;
      g.fillText(cat.korean, x, 240);
      g.fillStyle = "#292622";
      g.font = `500 34px ${SANS}`;
      menu
        .filter((m) => m.category === cat.id)
        .slice(0, 5)
        .forEach((m, j) => {
          const name = m.name.length > 22 ? m.name.slice(0, 21) + "…" : m.name;
          g.fillText(name, x, 320 + j * 76);
        });
    });
    g.fillStyle = "#62624C";
    g.font = `400 40px ${HAND}`;
    g.fillText("prices coming soon ♡ ask us about allergies", w / 2, h - 40);
  }, { fonts: [`700 64px ${HAND}`, `500 34px ${SANS}`] });
}

/** Painted wooden window frame wall (exterior band above the lintel). */
export function boardsTexture() {
  return canvasTexture("boards", 512, 256, (g, w, h) => {
    const r = rand(77);
    for (let x = 0; x < w; x += 32) {
      const tone = 0.85 + r() * 0.25;
      g.fillStyle = `rgb(${Math.round(112 * tone)},${Math.round(76 * tone)},${Math.round(50 * tone)})`;
      g.fillRect(x, 0, 30, h);
      g.fillStyle = "rgba(40,24,14,0.6)";
      g.fillRect(x + 30, 0, 2, h);
    }
  }, { repeat: true });
}
