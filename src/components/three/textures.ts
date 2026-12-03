import * as THREE from "three";

/**
 * Procedural canvas textures — zero network weight, generated once per
 * session and cached. Keeps the 3D scene free of large asset downloads.
 */

const cache = new Map<string, THREE.Texture>();

function canvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return [c, c.getContext("2d")!] as const;
}

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Speckled stoneware glaze (iron flecks). */
export function speckleTexture(base: string, fleck = "#5A4338") {
  const key = `speckle-${base}`;
  if (cache.has(key)) return cache.get(key)!;
  const [c, g] = canvas(512);
  const r = rand(7);
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.globalAlpha = 0.08 + r() * 0.35;
    g.fillStyle = fleck;
    const s = r() < 0.92 ? 0.6 + r() * 1.1 : 1.6 + r() * 1.4;
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, s, s * (0.7 + r() * 0.5), r() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

/** Honed travertine-like stone with soft veining and tiny pits. */
export function stoneTexture() {
  const key = "stone";
  if (cache.has(key)) return cache.get(key)!;
  const [c, g] = canvas(1024);
  const r = rand(21);
  g.fillStyle = "#E4D7C4";
  g.fillRect(0, 0, 1024, 1024);
  // broad tonal clouds
  g.filter = "blur(40px)";
  for (let i = 0; i < 40; i++) {
    g.globalAlpha = 0.08 + r() * 0.08;
    g.fillStyle = r() > 0.5 ? "#D3C2AC" : "#EFE6D8";
    g.beginPath();
    g.ellipse(r() * 1024, r() * 1024, 80 + r() * 220, 30 + r() * 90, r() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  // directional veins (travertine bedding)
  g.filter = "blur(1.5px)";
  for (let i = 0; i < 70; i++) {
    g.globalAlpha = 0.05 + r() * 0.12;
    g.strokeStyle = r() > 0.3 ? "#BFAA90" : "#F6EFE4";
    g.lineWidth = 0.6 + r() * 2.4;
    const y = r() * 1024;
    g.beginPath();
    g.moveTo(-20, y);
    for (let x = 0; x <= 1044; x += 60) g.lineTo(x, y + Math.sin(x * 0.006 + i) * 14 + (r() - 0.5) * 6);
    g.stroke();
  }
  // pits
  g.filter = "none";
  for (let i = 0; i < 260; i++) {
    g.globalAlpha = 0.15 + r() * 0.25;
    g.fillStyle = "#A8927A";
    g.beginPath();
    g.ellipse(r() * 1024, r() * 1024, 0.6 + r() * 2.6, 0.4 + r() * 0.9, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}

/** Drink surface: latte with a poured heart, or matcha cream with a cat-ear stencil. */
export function drinkTexture(kind: "latte" | "matcha") {
  const key = `drink-${kind}`;
  if (cache.has(key)) return cache.get(key)!;
  const S = 512;
  const [c, g] = canvas(S);
  const r = rand(kind === "latte" ? 3 : 5);
  const cx = S / 2;

  if (kind === "latte") {
    const grd = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grd.addColorStop(0, "#9C6A47");
    grd.addColorStop(0.7, "#7A4E33");
    grd.addColorStop(0.93, "#5B3A26");
    grd.addColorStop(1, "#3E271B");
    g.fillStyle = grd;
    g.fillRect(0, 0, S, S);
    // crema mottling
    for (let i = 0; i < 1600; i++) {
      g.globalAlpha = 0.05 + r() * 0.08;
      g.fillStyle = r() > 0.5 ? "#C08A5E" : "#4E3121";
      g.beginPath();
      g.arc(r() * S, r() * S, 1 + r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    // poured heart with soft edges + rosetta rings
    g.globalAlpha = 1;
    g.filter = "blur(2.5px)";
    g.fillStyle = "#F2E6D4";
    g.beginPath();
    g.moveTo(cx, 372);
    g.bezierCurveTo(140, 300, 136, 178, 214, 168);
    g.bezierCurveTo(240, 165, 256, 186, cx, 204);
    g.bezierCurveTo(256, 186, 272, 165, 298, 168);
    g.bezierCurveTo(376, 178, 372, 300, cx, 372);
    g.fill();
    g.strokeStyle = "#8A5C3E";
    g.globalAlpha = 0.45;
    for (let i = 0; i < 4; i++) {
      g.lineWidth = 4 - i * 0.6;
      g.beginPath();
      g.ellipse(cx, 250 + i * 18, 70 - i * 14, 28 - i * 5, 0, Math.PI * 0.05, Math.PI * 0.95);
      g.stroke();
    }
    g.globalAlpha = 0.9;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx, 180);
    g.lineTo(cx, 370);
    g.stroke();
  } else {
    const grd = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grd.addColorStop(0, "#F4EFE2");
    grd.addColorStop(0.85, "#E9E1CE");
    grd.addColorStop(1, "#BDB48F");
    g.fillStyle = grd;
    g.fillRect(0, 0, S, S);
    // dusted matcha cat-head stencil
    g.save();
    g.beginPath();
    g.arc(cx, 280, 96, 0, Math.PI * 2);
    g.moveTo(cx - 92, 236); g.lineTo(cx - 70, 140); g.lineTo(cx - 22, 196);
    g.moveTo(cx + 92, 236); g.lineTo(cx + 70, 140); g.lineTo(cx + 22, 196);
    g.clip();
    for (let i = 0; i < 9000; i++) {
      g.globalAlpha = 0.25 + r() * 0.5;
      g.fillStyle = r() > 0.3 ? "#6E7A3E" : "#8C9656";
      g.fillRect(cx - 120 + r() * 240, 120 + r() * 270, 1.4, 1.4);
    }
    g.restore();
    // stray powder
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.15 + r() * 0.3;
      g.fillStyle = "#7C8746";
      g.fillRect(cx - 160 + r() * 320, 100 + r() * 330, 1.2, 1.2);
    }
  }
  g.globalAlpha = 1;
  g.filter = "none";
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

/** Warm oak/walnut plank top with grain lines and knots. */
export function woodTexture() {
  const key = "wood";
  if (cache.has(key)) return cache.get(key)!;
  const [c, g] = canvas(1024);
  const r = rand(11);
  g.fillStyle = "#9A6A45";
  g.fillRect(0, 0, 1024, 1024);
  // planks
  const plank = 1024 / 5;
  for (let p = 0; p < 5; p++) {
    g.globalAlpha = 0.18;
    g.fillStyle = p % 2 ? "#B07C52" : "#875A39";
    g.fillRect(0, p * plank, 1024, plank);
    // grain
    for (let i = 0; i < 46; i++) {
      g.globalAlpha = 0.06 + r() * 0.14;
      g.strokeStyle = r() > 0.4 ? "#5A3A24" : "#C9996A";
      g.lineWidth = 0.6 + r() * 1.8;
      const y0 = p * plank + r() * plank;
      g.beginPath();
      g.moveTo(0, y0);
      for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y0 + Math.sin(x * 0.004 + i) * 5 + (r() - 0.5) * 2);
      g.stroke();
    }
    // knot
    if (r() > 0.4) {
      const kx = r() * 1024, ky = p * plank + plank * (0.3 + r() * 0.4);
      for (let k = 0; k < 6; k++) {
        g.globalAlpha = 0.18;
        g.strokeStyle = "#4A2E1C";
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(kx, ky, 10 + k * 7, 4 + k * 3, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    // seam
    g.globalAlpha = 0.55;
    g.fillStyle = "#3E2718";
    g.fillRect(0, p * plank, 1024, 2);
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}

/** Linen runner weave. */
export function linenTexture() {
  const key = "linen";
  if (cache.has(key)) return cache.get(key)!;
  const [c, g] = canvas(256);
  const r = rand(17);
  g.fillStyle = "#F5EFE5";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) {
    g.globalAlpha = 0.03 + r() * 0.05;
    g.fillStyle = "#6B5045";
    g.fillRect(0, i, 256, 1);
    g.fillRect(i, 0, 1, 256);
  }
  // woven stripe near the edges (like the runners in the café)
  g.globalAlpha = 0.18;
  g.fillStyle = "#C9B79F";
  g.fillRect(14, 0, 4, 256);
  g.fillRect(238, 0, 4, 256);
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set(key, t);
  return t;
}

/** Hand-plastered stone wall with a faint diamond trowel pattern. */
export function plasterTexture() {
  const key = "plaster";
  if (cache.has(key)) return cache.get(key)!;
  const [c, g] = canvas(1024);
  const r = rand(29);
  g.fillStyle = "#E3D6C3";
  g.fillRect(0, 0, 1024, 1024);
  g.filter = "blur(24px)";
  for (let i = 0; i < 50; i++) {
    g.globalAlpha = 0.12;
    g.fillStyle = r() > 0.5 ? "#D2C0A6" : "#EFE5D6";
    g.beginPath();
    g.arc(r() * 1024, r() * 1024, 40 + r() * 120, 0, Math.PI * 2);
    g.fill();
  }
  g.filter = "none";
  g.globalAlpha = 0.16;
  g.strokeStyle = "#A8927A";
  g.lineWidth = 2;
  for (let d = -1024; d < 2048; d += 128) {
    g.beginPath(); g.moveTo(d, 0); g.lineTo(d + 1024, 1024); g.stroke();
    g.beginPath(); g.moveTo(d, 1024); g.lineTo(d + 1024, 0); g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set(key, t);
  return t;
}

/** Open rattan weave with transparent gaps (use with alphaTest). */
export function rattanTexture() {
  const key = "rattan";
  if (cache.has(key)) return cache.get(key)!;
  const [c, g] = canvas(256);
  g.clearRect(0, 0, 256, 256);
  g.lineCap = "round";
  for (let i = -256; i < 512; i += 16) {
    g.strokeStyle = "#C9995E";
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    g.strokeStyle = "#B4824C";
    g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 3);
  cache.set(key, t);
  return t;
}

/** Soft radial sprite used as a fake bloom around light bulbs. */
export function glowTexture() {
  const key = "glow";
  if (cache.has(key)) return cache.get(key)!;
  const [c, g] = canvas(128);
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,236,200,1)");
  grd.addColorStop(0.2, "rgba(255,206,130,0.55)");
  grd.addColorStop(0.55, "rgba(255,180,90,0.12)");
  grd.addColorStop(1, "rgba(255,170,80,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}
