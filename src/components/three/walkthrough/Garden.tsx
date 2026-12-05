"use client";

import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box, FlowerHeads, Leaves, mats, type LeafT } from "./parts";
import { broadLeafTexture, ivyLeafTexture, rand } from "./walkTextures";

/*
  Garden + surroundings for the storefront, matching the art-direction mockup:
  pink hydrangea bushes in sandstone planters, big banana-leaf plants in
  terracotta pots, a leafy street tree casting dappled shade, a cream plaster
  wall on the left and an old brick wall with stone coping on the right.
*/

type V3 = [number, number, number];
const STREET = -0.54;

/* ── Hydrangea bush: leafy mound with round flower globes ───────────────── */
export function HydrangeaBush({ p, w = 1.6, d = 0.5, seed = 1, palette }: { p: V3; w?: number; d?: number; seed?: number; palette?: string[] }) {
  const key = (palette ?? []).join(",");
  const { leaves, heads } = useMemo(() => {
    const tones = key ? key.split(",") : ["#F2A7C3", "#E98AB2", "#F7C6D9", "#D9A5E6", "#FFFFFF", "#F4B6CF"];
    const r = rand(seed * 131 + 9);
    const leaves: LeafT[] = [];
    const heads: { p: V3; c: string; s: number; n: V3 }[] = [];
    // foliage mound
    const nLeaves = Math.round(w * 150);
    for (let i = 0; i < nLeaves; i++) {
      const x = (r() - 0.5) * w;
      const z = (r() - 0.5) * d;
      const hump = 1 - Math.pow((2 * x) / w, 2);
      const y = 0.05 + r() * (0.25 + 0.3 * hump);
      leaves.push({ p: [p[0] + x, p[1] + y, p[2] + z], r: [r() * 3, r() * 6.3, r() * 3], s: 1.3 + r() * 0.9 });
    }
    // flower globes sitting on top of the mound
    const nGlobes = Math.max(3, Math.round(w * 4.5));
    for (let g = 0; g < nGlobes; g++) {
      const gx = (g / (nGlobes - 1) - 0.5) * (w - 0.25) + (r() - 0.5) * 0.12;
      const hump = 1 - Math.pow((2 * gx) / w, 2);
      const gy = 0.32 + 0.3 * hump + r() * 0.1;
      const gz = (r() - 0.5) * d * 0.6 + 0.05;
      const R = 0.12 + r() * 0.06;
      const c = tones[Math.floor(r() * tones.length)];
      for (let k = 0; k < 34; k++) {
        // points over the upper/front of a sphere
        const u = r() * Math.PI * 2;
        const v = Math.acos(1 - r() * 1.4);
        const n: V3 = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
        heads.push({
          p: [p[0] + gx + n[0] * R, p[1] + gy + n[1] * R * 0.85, p[2] + gz + n[2] * R],
          n,
          c: r() < 0.25 ? "#FFFFFF" : c,
          s: 0.55 + r() * 0.35,
        });
      }
    }
    return { leaves, heads };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p[0], p[1], p[2], w, d, seed, key]);
  return (
    <group>
      <Leaves items={leaves} />
      <FlowerHeads items={heads} />
    </group>
  );
}

/* ── Big banana-leaf / bird-of-paradise plant in a terracotta pot ───────── */
const potGeo = (() => {
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  return new THREE.LatheGeometry(
    [v(0.0001, 0), v(0.15, 0), v(0.17, 0.03), v(0.22, 0.36), v(0.245, 0.37), v(0.25, 0.42), v(0.235, 0.43), v(0.215, 0.41), v(0.0001, 0.39)],
    48,
  );
})();
const bladeGeo = (() => {
  const g = new THREE.PlaneGeometry(1, 1, 6, 16);
  g.translate(0, 0.5, 0);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i);
    a.setZ(i, -0.25 * y * y + 0.22 * x * x + 0.03 * Math.sin(y * 18) * Math.abs(x)); // arch + cup + slight ripple
  }
  g.computeVertexNormals();
  return g;
})();

export function BananaPlant({ p, height = 1.6, seed = 3 }: { p: V3; height?: number; seed?: number }) {
  const m = useMemo(
    () => ({
      pot: new THREE.MeshStandardMaterial({ color: "#C47A50", roughness: 0.9 }),
      soil: new THREE.MeshStandardMaterial({ color: "#3A2A1E", roughness: 1 }),
      stem: new THREE.MeshStandardMaterial({ color: "#6E8A45", roughness: 0.6 }),
      leaf: [0, 1, 2].map((v) => new THREE.MeshStandardMaterial({ map: broadLeafTexture(v), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5 })),
    }),
    [],
  );
  const leaves = useMemo(() => {
    const r = rand(seed * 77 + 5);
    const s = height / 1.6;
    return Array.from({ length: 11 }, (_, i) => {
      const a = i * 2.399 + r() * 0.5;
      const stemH = (0.55 + r() * 0.55) * s;
      const lean = 0.08 + r() * 0.18;
      const top = new THREE.Vector3(Math.cos(a) * lean * s, 0.4 + stemH, Math.sin(a) * lean * s);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.4, 0),
        new THREE.Vector3(top.x * 0.4, 0.4 + stemH * 0.55, top.z * 0.4),
        top,
      ]);
      return { a, top, curve, len: (0.55 + r() * 0.35) * s, tilt: 0.25 + r() * 0.55, twist: (r() - 0.5) * 0.6, mat: i % 3 };
    });
  }, [height, seed]);
  return (
    <group position={p}>
      <mesh geometry={potGeo} material={m.pot} castShadow receiveShadow />
      <mesh position-y={0.395} rotation-x={-Math.PI / 2} material={m.soil}>
        <circleGeometry args={[0.215, 32]} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i}>
          <mesh material={m.stem} castShadow>
            <tubeGeometry args={[l.curve, 10, 0.012, 6, false]} />
          </mesh>
          <group position={l.top} rotation-y={-l.a + Math.PI / 2}>
            <mesh geometry={bladeGeo} material={m.leaf[l.mat]} rotation={[l.tilt, 0, l.twist]} scale={[l.len * 0.42, l.len, l.len]} castShadow />
          </group>
        </group>
      ))}
    </group>
  );
}

/* ── Leafy street tree (top right of the composition) ───────────────────── */
export function LeafyTree({ p, seed = 21 }: { p: V3; seed?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const map = useMemo(() => ivyLeafTexture(), []);
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5A4636", roughness: 0.95 }), []);
  const COUNT = 2600;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const r = rand(seed);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const clumps: [number, number, number, number][] = [
      [0, 5.6, 0, 2.4], [-1.8, 5.0, 0.6, 1.8], [1.6, 5.2, -0.4, 1.9], [-0.6, 6.8, -0.5, 1.7], [0.9, 4.4, 1.2, 1.5], [-2.6, 4.2, -0.6, 1.4],
    ];
    const tints = ["#FFFFFF", "#E8F2D8", "#D2E2BE", "#C2D6A8", "#F4F9E6"];
    for (let i = 0; i < COUNT; i++) {
      const [cx, cy, cz, R] = clumps[i % clumps.length];
      // points biased toward the clump surface → fuller silhouette
      const u = r() * Math.PI * 2, v = Math.acos(2 * r() - 1), rr = R * Math.cbrt(0.35 + 0.65 * r());
      o.position.set(cx + rr * Math.sin(v) * Math.cos(u), cy + rr * Math.cos(v) * 0.8, cz + rr * Math.sin(v) * Math.sin(u));
      o.rotation.set(r() * 3, r() * 6.3, r() * 3);
      o.scale.setScalar(0.16 + r() * 0.08);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, col.set(tints[Math.floor(r() * tints.length)]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [seed]);
  return (
    <group position={p}>
      <mesh position-y={2.4} material={bark} castShadow>
        <cylinderGeometry args={[0.16, 0.26, 4.8, 12]} />
      </mesh>
      {[[-0.9, 4.6, 0.3, 0.7], [0.9, 4.4, -0.2, -0.6], [0.2, 5.4, 0.5, 0.2]].map(([x, y, z, rz], i) => (
        <mesh key={i} position={[x / 2, y - 0.6, z / 2]} rotation={[0, 0, rz]} material={bark} castShadow>
          <cylinderGeometry args={[0.05, 0.1, 2, 8]} />
        </mesh>
      ))}
      <instancedMesh ref={ref} args={[undefined, undefined, COUNT]}>
        <planeGeometry args={[2, 2]} />
        <meshStandardMaterial map={map} alphaTest={0.45} side={THREE.DoubleSide} roughness={0.6} />
      </instancedMesh>
    </group>
  );
}

/**
 * Dappled sunlight: invisible leaf clumps placed along the sun direction, so
 * the pavement and steps get soft, broken tree shade — like the mockup.
 */
export function DappleGobo() {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), []);
  const blobs = useMemo(() => {
    const r = rand(555);
    const sun = new THREE.Vector3(-7.5, 6.5, 9).normalize();
    const out: { p: V3; s: V3 }[] = [];
    for (let i = 0; i < 170; i++) {
      // a spot on the ground in front of the café…
      const gx = -7 + r() * 15;
      const gz = 0.8 + r() * 7;
      if (r() < 0.35) continue; // gaps = sun patches
      // …lifted toward the sun to a canopy height of ~5 m
      const t = (5.4 + r() * 0.8 - STREET) / sun.y;
      out.push({
        p: [gx + sun.x * t, STREET + sun.y * t, gz + sun.z * t],
        s: [0.25 + r() * 0.45, 0.12 + r() * 0.2, 0.25 + r() * 0.45],
      });
    }
    return out;
  }, []);
  return (
    <group>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.p} scale={b.s} material={mat} castShadow>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Side walls ──────────────────────────────────────────────────────────── */
export function SideWalls() {
  const m = mats();
  return (
    <group>
      {/* left: tall cream plaster wall with a sandstone planter of hydrangeas */}
      <Box p={[-8.4, 1.55, -0.2]} s={[7.4, 3.2, 0.3]} m={m.creamPlaster} />
      <Box p={[-8.4, 3.18, -0.2]} s={[7.5, 0.06, 0.34]} m={m.stone} />
      <Box p={[-6.3, -0.27, 0.55]} s={[3.2, 0.54, 1.2]} m={m.stone} />
      <HydrangeaBush p={[-6.2, 0, 0.55]} w={2.8} d={0.8} seed={11} />
      {/* right: old brick garden wall with stone coping */}
      <Box p={[7.9, 1.2, -0.25]} s={[6.4, 2.6, 0.3]} m={m.brick} />
      <Box p={[7.9, 2.55, -0.25]} s={[6.5, 0.12, 0.42]} m={m.stone} />
      <Box p={[6.9, -0.27, 0.45]} s={[3.6, 0.54, 1.0]} m={m.stone} />
      <HydrangeaBush p={[7.0, 0, 0.45]} w={3.2} d={0.7} seed={17} palette={["#7FA35E", "#F2A7C3", "#FFFFFF", "#E98AB2"]} />
    </group>
  );
}
