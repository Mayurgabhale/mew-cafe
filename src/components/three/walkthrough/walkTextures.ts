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
  const S = 2; // draw at 2× for crisp lettering and edges up close
  const c = document.createElement("canvas");
  c.width = w * S;
  c.height = h * S;
  const g = c.getContext("2d")!;
  g.setTransform(S, 0, 0, S, 0, 0);
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  if (opts.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.fonts?.length && typeof document !== "undefined" && document.fonts) {
    Promise.all(opts.fonts.map((f) => document.fonts.load(f)))
      .then(() => {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, c.width, c.height);
        g.setTransform(S, 0, 0, S, 0, 0);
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

// ── Street boards in front of the café ─────────────────────────────────────

/** Make chalk look like chalk: grainy specks knocked out of the strokes. */
function chalkify(g: CanvasRenderingContext2D, w: number, h: number, slate: string) {
  const r = rand(909);
  g.fillStyle = slate;
  for (let i = 0; i < 9000; i++) {
    g.globalAlpha = 0.25 + r() * 0.5;
    g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5);
  }
  g.globalAlpha = 1;
}

function slateBase(g: CanvasRenderingContext2D, w: number, h: number) {
  const r = rand(311);
  g.fillStyle = "#2B302D";
  g.fillRect(0, 0, w, h);
  // old erased chalk haze
  for (let i = 0; i < 24; i++) {
    g.globalAlpha = 0.035;
    g.fillStyle = "#F2EEE6";
    g.beginPath();
    g.ellipse(r() * w, r() * h, 60 + r() * 160, 20 + r() * 60, r() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** 1 — A-frame chalkboard: today's special. */
export function chalkSpecialTexture() {
  return canvasTexture("board-special", 600, 900, (g, w, h) => {
    slateBase(g, w, h);
    g.textAlign = "center";
    g.fillStyle = "rgba(246,241,232,0.95)";
    g.font = `400 44px ${HAND}`;
    g.fillText("~ today's special ~", w / 2, 92);
    g.font = `700 92px ${HAND}`;
    g.fillStyle = "#CFE6B0";
    g.fillText("Mew", w / 2, 210);
    g.fillText("Matcha", w / 2, 300);
    g.fillText("Cloud", w / 2, 390);
    g.font = `400 40px ${HAND}`;
    g.fillStyle = "rgba(246,241,232,0.9)";
    g.fillText("oat milk · salted cream", w / 2, 450);
    g.fillText("& a little cat ear ♡", w / 2, 498);
    // doodle: iced glass with cat ears + steam-less straw
    g.strokeStyle = "rgba(246,241,232,0.92)";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(220, 560); g.lineTo(240, 760); g.lineTo(360, 760); g.lineTo(380, 560); g.closePath();
    g.moveTo(240, 560); g.lineTo(256, 528); g.lineTo(272, 560);
    g.moveTo(328, 560); g.lineTo(344, 528); g.lineTo(360, 560);
    g.moveTo(330, 760); g.lineTo(400, 500);
    g.stroke();
    g.strokeStyle = "#CFE6B0";
    g.beginPath();
    g.moveTo(232, 650); g.quadraticCurveTo(300, 630, 370, 650);
    g.stroke();
    g.fillStyle = "#F8C9D4";
    g.font = `400 40px ${HAND}`;
    g.fillText("✿", 140, 700);
    g.fillText("✿", 460, 620);
    g.fillStyle = "rgba(246,241,232,0.9)";
    g.font = `400 36px ${HAND}`;
    g.fillText("come in, stay a while", w / 2, 840);
    chalkify(g, w, h, "#2B302D");
  }, { fonts: [`700 64px ${HAND}`] });
}

/** 2 — Wooden easel: welcome poster with a line-drawn cat. */
export function welcomeBoardTexture() {
  return canvasTexture("board-welcome", 640, 860, (g, w, h) => {
    g.fillStyle = "#FBF6EC";
    g.fillRect(0, 0, w, h);
    // paper grain
    const r = rand(55);
    for (let i = 0; i < 2500; i++) {
      g.globalAlpha = 0.05;
      g.fillStyle = r() > 0.5 ? "#C9B79F" : "#FFFFFF";
      g.fillRect(r() * w, r() * h, 2, 2);
    }
    g.globalAlpha = 1;
    g.textAlign = "center";
    g.fillStyle = "#8B5E3C";
    g.font = `700 76px ${HAND}`;
    g.fillText("어서오세요", w / 2, 130);
    g.fillStyle = "#4A332A";
    g.font = `400 46px ${HAND}`;
    g.fillText("welcome to", w / 2, 200);
    g.font = `500 112px ${SERIF}`;
    g.fillText("MEW", w / 2, 320);
    g.font = `500 34px ${SANS}`;
    g.fillText("C  A  F  É", w / 2, 372);
    // loaf cat line drawing
    g.strokeStyle = "#4A332A";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.ellipse(w / 2, 560, 150, 70, 0, Math.PI, 0); // back
    g.moveTo(w / 2 - 150, 560); g.lineTo(w / 2 + 150, 560); // base
    g.stroke();
    g.beginPath();
    g.arc(w / 2 + 120, 520, 52, 0, Math.PI * 2); // head
    g.stroke();
    g.beginPath();
    g.moveTo(w / 2 + 80, 486); g.lineTo(w / 2 + 88, 440); g.lineTo(w / 2 + 112, 470);
    g.moveTo(w / 2 + 128, 470); g.lineTo(w / 2 + 156, 440); g.lineTo(w / 2 + 162, 486);
    g.moveTo(w / 2 + 100, 524); g.quadraticCurveTo(w / 2 + 108, 532, w / 2 + 116, 524); // closed eyes
    g.moveTo(w / 2 + 128, 524); g.quadraticCurveTo(w / 2 + 136, 532, w / 2 + 144, 524);
    g.moveTo(w / 2 - 150, 556); g.quadraticCurveTo(w / 2 - 210, 540, w / 2 - 180, 600); // tail
    g.stroke();
    g.fillStyle = "#E8A3A8";
    g.beginPath();
    g.arc(w / 2 + 122, 540, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#4A332A";
    g.font = `400 40px ${HAND}`;
    g.fillText("a little pause,", w / 2, 680);
    g.fillText("a lot of comfort ♡", w / 2, 730);
    g.fillStyle = "#62624C";
    g.font = `400 32px ${HAND}`;
    g.fillText("coffee · matcha · chai · desserts", w / 2, 800);
  }, { fonts: [`700 64px ${HAND}`, `500 64px ${SERIF}`, `500 34px ${SANS}`] });
}

/** 3 — Cream sandwich board: mini menu with an arrow pointing to the door. */
export function sandwichMenuTexture() {
  return canvasTexture("board-sandwich", 600, 900, (g, w, h) => {
    g.fillStyle = "#F5EEE1";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#8B5E3C";
    g.lineWidth = 4;
    g.setLineDash([10, 8]);
    g.strokeRect(26, 26, w - 52, h - 52);
    g.setLineDash([]);
    g.textAlign = "center";
    g.fillStyle = "#4A332A";
    g.font = `700 64px ${HAND}`;
    g.fillText("MEW menu", w / 2, 120);
    g.font = `400 34px ${HAND}`;
    g.fillStyle = "#8B5E3C";
    g.fillText("메뉴 · a few favourites", w / 2, 170);
    const items: [string, string][] = [
      ["iced matcha latte", "#7FA04E"],
      ["strawberry matcha", "#D9475B"],
      ["injeolmi latte", "#B8925F"],
      ["cutting masala chai", "#9C6B45"],
      ["brown butter croffle", "#C98B4A"],
      ["rose falooda bingsu", "#E8A3A8"],
    ];
    items.forEach(([t, c], i) => {
      const y = 260 + i * 78;
      g.fillStyle = c;
      g.beginPath();
      g.arc(110, y - 12, 12, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#292622";
      g.textAlign = "left";
      g.font = `400 44px ${HAND}`;
      g.fillText(t, 140, y);
    });
    g.textAlign = "center";
    g.fillStyle = "#4A332A";
    g.font = `700 54px ${HAND}`;
    g.fillText("come on in", w / 2, 790);
    // arrow
    g.strokeStyle = "#4A332A";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(170, 830); g.quadraticCurveTo(300, 870, 430, 826);
    g.moveTo(430, 826); g.lineTo(404, 810);
    g.moveTo(430, 826); g.lineTo(410, 850);
    g.stroke();
  }, { fonts: [`700 64px ${HAND}`] });
}

/** 4 — Round hanging sign with cat ears: photo spot. */
export function roundSignTexture() {
  return canvasTexture("board-round", 512, 512, (g, w) => {
    g.clearRect(0, 0, w, w);
    g.beginPath();
    g.arc(256, 256, 250, 0, Math.PI * 2);
    g.fillStyle = "#E8A3A8";
    g.fill();
    g.beginPath();
    g.arc(256, 256, 222, 0, Math.PI * 2);
    g.fillStyle = "#FBF6EC";
    g.fill();
    g.textAlign = "center";
    g.fillStyle = "#4A332A";
    g.font = `700 62px ${HAND}`;
    g.fillText("photo spot", 256, 190);
    g.font = `400 40px ${HAND}`;
    g.fillStyle = "#8B5E3C";
    g.fillText("포토존", 256, 240);
    // camera doodle
    g.strokeStyle = "#4A332A";
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.strokeRect(176, 282, 160, 104);
    g.strokeRect(206, 266, 44, 18);
    g.beginPath();
    g.arc(256, 334, 32, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#4A332A";
    g.font = `400 34px ${HAND}`;
    g.fillText("say cheese ♡", 256, 440);
  }, { fonts: [`700 62px ${HAND}`] });
}

// ── Foliage cut-outs (used with alphaTest on flat cards) ────────────────────

/** A single ivy leaf: lobed shape, light veins, darker rim — transparent outside. */
export function ivyLeafTexture() {
  return canvasTexture("ivy-leaf", 256, 256, (g, w) => {
    g.clearRect(0, 0, w, w);
    const c = w / 2;
    const leaf = () => {
      g.beginPath();
      g.moveTo(c, 236); // stem end
      g.bezierCurveTo(c - 30, 200, c - 118, 196, c - 112, 140); // lower-left lobe
      g.bezierCurveTo(c - 108, 112, c - 70, 118, c - 64, 96);
      g.bezierCurveTo(c - 72, 60, c - 30, 24, c, 14); // tip
      g.bezierCurveTo(c + 30, 24, c + 72, 60, c + 64, 96);
      g.bezierCurveTo(c + 70, 118, c + 108, 112, c + 112, 140);
      g.bezierCurveTo(c + 118, 196, c + 30, 200, c, 236);
      g.closePath();
    };
    const grd = g.createRadialGradient(c, 120, 10, c, 140, 130);
    grd.addColorStop(0, "#7FA35E");
    grd.addColorStop(0.6, "#557A3E");
    grd.addColorStop(1, "#33522A");
    leaf();
    g.fillStyle = grd;
    g.fill();
    g.save();
    leaf();
    g.clip();
    // waxy sheen
    const sheen = g.createLinearGradient(c - 80, 40, c + 60, 200);
    sheen.addColorStop(0, "rgba(255,255,240,0.18)");
    sheen.addColorStop(0.5, "rgba(255,255,240,0)");
    g.fillStyle = sheen;
    g.fillRect(0, 0, w, w);
    // veins
    g.strokeStyle = "rgba(214,232,180,0.75)";
    g.lineCap = "round";
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(c, 232); g.lineTo(c, 30);
    g.moveTo(c, 150); g.quadraticCurveTo(c - 50, 140, c - 100, 150);
    g.moveTo(c, 150); g.quadraticCurveTo(c + 50, 140, c + 100, 150);
    g.moveTo(c, 110); g.quadraticCurveTo(c - 30, 92, c - 58, 100);
    g.moveTo(c, 110); g.quadraticCurveTo(c + 30, 92, c + 58, 100);
    g.stroke();
    g.lineWidth = 1.5;
    g.strokeStyle = "rgba(214,232,180,0.4)";
    g.beginPath();
    g.moveTo(c - 50, 145); g.lineTo(c - 70, 175);
    g.moveTo(c + 50, 145); g.lineTo(c + 70, 175);
    g.moveTo(c, 70); g.lineTo(c - 24, 56);
    g.moveTo(c, 70); g.lineTo(c + 24, 56);
    g.stroke();
    g.restore();
  });
}

/** A drooping wisteria raceme: hundreds of small pea-flowers, dense at the top, tapering. */
export function wisteriaTexture() {
  return canvasTexture("wisteria", 256, 768, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rand(4242);
    const c = w / 2;
    // stem
    g.strokeStyle = "#6B5A3E";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(c, 0);
    g.quadraticCurveTo(c + 6, h * 0.5, c - 4, h * 0.95);
    g.stroke();
    // a few leaflets at the top
    for (let i = 0; i < 7; i++) {
      g.save();
      g.translate(c + (r() - 0.5) * 40, 10 + r() * 50);
      g.rotate((r() - 0.5) * 2.4);
      g.fillStyle = r() > 0.5 ? "#6F9455" : "#4F7040";
      g.beginPath();
      g.ellipse(0, 0, 9, 26, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    // florets: bottom first so the top layers overlap naturally
    const N = 520;
    for (let i = N - 1; i >= 0; i--) {
      const t = i / N; // 0 top → 1 tip
      const y = 40 + t * (h - 70) + (r() - 0.5) * 10;
      const spread = (1 - t) * 92 + 10;
      const x = c + (r() - 0.5) * 2 * spread * Math.sqrt(r()) + Math.sin(t * 3) * 4;
      const size = 6 + (1 - t) * 9 + r() * 3;
      // colour deepens toward the unopened tip
      const hue = 262 + r() * 14;
      const light = 78 - t * 22 + r() * 6;
      const sat = 45 + t * 25;
      g.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
      g.beginPath();
      g.ellipse(x, y, size, size * 0.72, (r() - 0.5) * 1.2, 0, Math.PI * 2);
      g.fill();
      // keel highlight
      g.fillStyle = `hsla(${hue - 6}, 60%, ${Math.min(95, light + 14)}%, 0.8)`;
      g.beginPath();
      g.ellipse(x, y + size * 0.15, size * 0.45, size * 0.3, 0, 0, Math.PI * 2);
      g.fill();
      if (r() < 0.12) {
        g.fillStyle = "rgba(255,240,140,0.85)"; // the little yellow eye
        g.beginPath();
        g.arc(x, y - size * 0.2, 1.6, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
}

/** Striped awning canvas (cream + sage). */
export function awningTexture() {
  return canvasTexture("awning", 512, 256, (g, w, h) => {
    const stripe = 32;
    for (let x = 0; x < w; x += stripe * 2) {
      g.fillStyle = "#F4EDE1";
      g.fillRect(x, 0, stripe, h);
      g.fillStyle = "#9DAF8A";
      g.fillRect(x + stripe, 0, stripe, h);
    }
    // woven fabric grain + soft fold shading
    const r = rand(64);
    for (let i = 0; i < 3000; i++) {
      g.globalAlpha = 0.05;
      g.fillStyle = r() > 0.5 ? "#000" : "#fff";
      g.fillRect(r() * w, r() * h, 2, 1);
    }
    g.globalAlpha = 1;
    const shade = g.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "rgba(0,0,0,0.08)");
    shade.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
  }, { repeat: true });
}

/** Awning valance: same stripes, scalloped bottom edge (transparent below). */
export function valanceTexture() {
  return canvasTexture("valance", 512, 128, (g, w, h) => {
    const stripe = 32;
    g.save();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w, 0);
    g.lineTo(w, h * 0.55);
    for (let x = w; x > 0; x -= stripe * 2) {
      g.arc(x - stripe, h * 0.55, stripe, 0, Math.PI, false);
    }
    g.closePath();
    g.clip();
    for (let x = 0; x < w; x += stripe * 2) {
      g.fillStyle = "#F4EDE1";
      g.fillRect(x, 0, stripe, h);
      g.fillStyle = "#9DAF8A";
      g.fillRect(x + stripe, 0, stripe, h);
    }
    g.restore();
  }, { repeat: true });
}

/** Broad tropical leaf (ficus/philodendron-like): midrib, curved lateral veins,
 *  subtle variegation, a slightly sun-worn edge. Transparent outside. */
export function broadLeafTexture(variant = 0) {
  return canvasTexture(`broad-leaf-${variant}`, 256, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rand(700 + variant * 13);
    const c = w / 2;
    const shape = () => {
      g.beginPath();
      g.moveTo(c, h - 6);
      g.bezierCurveTo(c - 150, h * 0.72, c - 120, h * 0.18, c, 8);
      g.bezierCurveTo(c + 120, h * 0.18, c + 150, h * 0.72, c, h - 6);
      g.closePath();
    };
    const tones = [
      ["#86AD62", "#4E7A3A", "#2F4F26"],
      ["#9BBB6A", "#5D8740", "#365A2A"],
      ["#7AA05A", "#456E36", "#2A4522"],
    ][variant % 3];
    const grd = g.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, tones[2]);
    grd.addColorStop(0.5, tones[0]);
    grd.addColorStop(1, tones[1]);
    shape();
    g.fillStyle = grd;
    g.fill();
    g.save();
    shape();
    g.clip();
    // mottled variegation
    for (let i = 0; i < 140; i++) {
      g.globalAlpha = 0.07;
      g.fillStyle = r() > 0.5 ? "#C9E09A" : "#22361C";
      g.beginPath();
      g.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 16, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    // midrib + lateral veins
    g.strokeStyle = "rgba(222,236,190,0.85)";
    g.lineWidth = 4;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(c, h - 6);
    g.quadraticCurveTo(c + 4, h / 2, c, 14);
    g.stroke();
    g.lineWidth = 1.6;
    g.strokeStyle = "rgba(214,232,180,0.55)";
    for (let y = 60; y < h - 40; y += 34) {
      const span = Math.sin((y / h) * Math.PI) * 108;
      g.beginPath();
      g.moveTo(c, y + 18);
      g.quadraticCurveTo(c - span * 0.5, y + 6, c - span, y - 10);
      g.moveTo(c, y + 18);
      g.quadraticCurveTo(c + span * 0.5, y + 6, c + span, y - 10);
      g.stroke();
    }
    // waxy highlight
    const sheen = g.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0.1, "rgba(255,255,235,0.16)");
    sheen.addColorStop(0.45, "rgba(255,255,235,0)");
    g.fillStyle = sheen;
    g.fillRect(0, 0, w, h);
    g.restore();
    // sun-worn rim
    shape();
    g.strokeStyle = "rgba(120,110,50,0.55)";
    g.lineWidth = 3;
    g.stroke();
  });
}

/** A small flower head (white petals so instance colours tint it), with a warm centre. */
export function flowerHeadTexture() {
  return canvasTexture("flower-head", 256, 256, (g, w) => {
    g.clearRect(0, 0, w, w);
    const c = w / 2;
    const petals = 9;
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2 + layer * 0.35;
        g.save();
        g.translate(c, c);
        g.rotate(a);
        const grd = g.createLinearGradient(0, 0, 0, -110);
        grd.addColorStop(0, layer ? "#E8E2DA" : "#F4F0EA");
        grd.addColorStop(1, "#FFFFFF");
        g.fillStyle = grd;
        g.beginPath();
        g.ellipse(0, -62 + layer * 12, 26 - layer * 6, 58 - layer * 12, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(0,0,0,0.08)";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(0, -20);
        g.lineTo(0, -100 + layer * 20);
        g.stroke();
        g.restore();
      }
    }
    const cg = g.createRadialGradient(c, c, 2, c, c, 26);
    cg.addColorStop(0, "#F7D24A");
    cg.addColorStop(1, "#B8781E");
    g.fillStyle = cg;
    g.beginPath();
    g.arc(c, c, 24, 0, Math.PI * 2);
    g.fill();
  });
}
