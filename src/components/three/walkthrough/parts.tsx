"use client";

import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { brickTexture, boardsTexture, flowerHeadTexture, ivyLeafTexture, wireGlassTexture } from "./walkTextures";
import { linenTexture, plasterTexture, stoneTexture, woodTexture } from "../textures";

/* Shared materials + small building blocks for the walk-through. */

type V3 = [number, number, number];

let matCache: ReturnType<typeof buildMats> | null = null;

function tex(t: THREE.Texture, rx: number, ry: number) {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
}

function buildMats() {
  const wood = woodTexture();
  return {
    darkWood: new THREE.MeshStandardMaterial({ color: "#7A5236", map: tex(wood, 1, 1), roughness: 0.75 }),
    beam: new THREE.MeshStandardMaterial({ color: "#6B4A33", map: tex(wood, 2, 0.4), roughness: 0.8 }),
    birch: new THREE.MeshStandardMaterial({ color: "#F0D9B5", map: tex(wood, 0.5, 0.5), roughness: 0.6 }),
    tableTop: new THREE.MeshStandardMaterial({ map: tex(wood, 1, 2), roughness: 0.55 }),
    floor: new THREE.MeshStandardMaterial({ color: "#A9805C", map: tex(wood, 2, 5), roughness: 0.62 }), // warm planks until the scan loads
    teal: new THREE.MeshStandardMaterial({ color: "#2F6B66", roughness: 0.8 }),
    checkLinen: new THREE.MeshStandardMaterial({ color: "#FFFDF6", map: tex(linenTexture(), 2, 10), roughness: 0.95 }),
    ceiling: new THREE.MeshStandardMaterial({ color: "#5E4030", map: tex(wood, 3, 4), roughness: 0.9 }),
    brick: new THREE.MeshStandardMaterial({ map: tex(brickTexture(), 4, 1.6), roughness: 0.95 }),
    brickFacade: new THREE.MeshStandardMaterial({ map: tex(brickTexture(), 1.4, 0.6), roughness: 0.95 }),
    plaster: new THREE.MeshStandardMaterial({ map: tex(plasterTexture(), 2.4, 1), roughness: 1 }),
    stone: new THREE.MeshStandardMaterial({ color: "#D8D0C4", map: tex(stoneTexture(), 2, 1), roughness: 0.95 }),
    street: new THREE.MeshStandardMaterial({ color: "#CFC8BD", map: tex(stoneTexture(), 8, 8), roughness: 1 }),
    linen: new THREE.MeshStandardMaterial({ map: tex(linenTexture(), 1, 6), roughness: 0.95 }),
    boards: new THREE.MeshStandardMaterial({ map: tex(boardsTexture(), 4, 1), roughness: 0.85, side: THREE.DoubleSide }),
    // wire lattice overlay (see-through, slightly reflective)
    glass: new THREE.MeshPhysicalMaterial({ map: tex(wireGlassTexture(), 3, 2), transparent: true, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }),
    // the glass pane itself: real transmission + sky reflections at grazing angles
    glassPane: new THREE.MeshPhysicalMaterial({ color: "#F4F8F8", transmission: 1, thickness: 0.02, ior: 1.5, roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4, specularIntensity: 1, side: THREE.DoubleSide }),
    roof: new THREE.MeshStandardMaterial({ color: "#4D4642", roughness: 0.85 }),
    cushion: new THREE.MeshStandardMaterial({ color: "#5E6E45", roughness: 0.9 }),
    oak: new THREE.MeshStandardMaterial({ color: "#D9B48C", map: tex(wood, 1, 1), roughness: 0.6 }),
    creamPlaster: new THREE.MeshStandardMaterial({ color: "#F3EBDF", map: tex(plasterTexture(), 3, 1), roughness: 0.95, side: THREE.DoubleSide }),
    steel: new THREE.MeshStandardMaterial({ color: "#26221F", metalness: 0.55, roughness: 0.38 }),
    clearGlass: new THREE.MeshStandardMaterial({ color: "#DDE8EA", transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    metal: new THREE.MeshStandardMaterial({ color: "#C9C6C0", metalness: 0.85, roughness: 0.25 }),
    blackMetal: new THREE.MeshStandardMaterial({ color: "#2A2522", metalness: 0.6, roughness: 0.45 }),
    terracotta: new THREE.MeshStandardMaterial({ color: "#C27A55", roughness: 0.9 }),
    counterTop: new THREE.MeshStandardMaterial({ color: "#EFE8DD", map: tex(stoneTexture(), 1, 0.3), roughness: 0.35 }),
    jute: new THREE.MeshStandardMaterial({ color: "#CDB58C", map: tex(linenTexture(), 6, 4), roughness: 1 }),
  };
}

export const mats = () => {
  if (!matCache) {
    matCache = buildMats();
    weather(matCache.brick, 1);
    weather(matCache.brickFacade, 1);
    weather(matCache.stone, 0.7);
    weather(matCache.street, 0.5);
    weather(matCache.boards, 0.6);
  }
  return matCache;
};

/** A box with a material, casting/receiving shadows. */
export function Box({ p, s, m, r }: { p: V3; s: V3; m: THREE.Material; r?: V3 }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow receiveShadow>
      <boxGeometry args={s} />
    </mesh>
  );
}

/** Instanced small spheres — flowers, wisteria blossoms, berries. */
export function Dots({ items, radius = 0.035 }: { items: { p: V3; c: string; s?: number }[]; radius?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.setScalar(it.s ?? 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow>
      <icosahedronGeometry args={[radius, 1]} />
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
}

export interface LeafT { p: V3; r: V3; s: number; c?: string }

/** Instanced leaves (flattened ellipsoids) for ivy, vines and foliage. */
export function Leaves({ items }: { items: LeafT[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const leafMap = useMemo(() => ivyLeafTexture(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(...it.r);
      o.scale.set(0.07 * it.s, 0.07 * it.s, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      // subtle per-leaf tint variation over the leaf texture
      m.setColorAt(i, col.set(it.c ?? ["#FFFFFF", "#E2EED2", "#CFE0BE", "#F2F7E6"][i % 4]));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      <planeGeometry args={[2, 2]} />
      <meshStandardMaterial map={leafMap} alphaTest={0.45} roughness={0.55} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

/** Leaves along a hanging or climbing vine. */
export function vine(from: V3, to: V3, count: number, seed: number, spread = 0.12): LeafT[] {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: LeafT[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    out.push({
      p: [
        from[0] + (to[0] - from[0]) * t + (r() - 0.5) * spread,
        from[1] + (to[1] - from[1]) * t + (r() - 0.5) * spread * 0.5,
        from[2] + (to[2] - from[2]) * t + (r() - 0.5) * spread,
      ],
      r: [r() * Math.PI, r() * Math.PI * 2, r() * Math.PI],
      s: 0.7 + r() * 0.7,
    });
  }
  return out;
}

/** Birch café chair with a green cushion (like the ones in the reference). */
export function Chair({ p, rotY = 0, green = false }: { p: V3; rotY?: number; green?: boolean }) {
  const m = mats();
  return (
    <group position={p} rotation-y={rotY}>
      <Box p={[0, 0.45, 0]} s={[0.44, 0.04, 0.44]} m={m.birch} />
      <Box p={[0, 0.49, 0.01]} s={[0.4, 0.04, 0.38]} m={m.cushion} />
      <Box p={[0, 0.78, -0.2]} s={[0.42, 0.2, 0.035]} m={m.birch} />
      {green && <Box p={[0, 0.74, -0.175]} s={[0.4, 0.3, 0.04]} m={m.cushion} />}
      {[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([x, z]) => (
        <Box key={`${x}${z}`} p={[x, 0.22, z]} s={[0.035, 0.45, 0.035]} m={m.birch} />
      ))}
      {[-0.19, 0.19].map((x) => (
        <Box key={x} p={[x, 0.62, -0.2]} s={[0.035, 0.34, 0.035]} m={m.birch} />
      ))}
    </group>
  );
}

/** Wooden table on four legs, with an optional linen runner. */
export function Table({ p, w, d, runner = true }: { p: V3; w: number; d: number; runner?: boolean }) {
  const m = mats();
  return (
    <group position={p}>
      <Box p={[0, 0.75, 0]} s={[w, 0.05, d]} m={m.tableTop} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
        <Box key={`${sx}${sz}`} p={[sx * (w / 2 - 0.06), 0.37, sz * (d / 2 - 0.06)]} s={[0.06, 0.74, 0.06]} m={m.darkWood} />
      ))}
      {runner && (
        <mesh position={[0, 0.778, 0]} rotation-x={-Math.PI / 2} material={m.linen} receiveShadow>
          <planeGeometry args={[Math.min(w, d) * 0.42, Math.max(w, d) * 1.02]} />
        </mesh>
      )}
    </group>
  );
}

/** Small cylinder cup for shelves and counters. */
export function SmallCup({ p, c = "#F3ECE1", s = 1 }: { p: V3; c?: string; s?: number }) {
  return (
    <mesh position={p} scale={s} castShadow>
      <cylinderGeometry args={[0.04, 0.032, 0.08, 16]} />
      <meshStandardMaterial color={c} roughness={0.35} />
    </mesh>
  );
}

export const useStable = <T,>(f: () => T) => useMemo(f, []); // eslint-disable-line react-hooks/exhaustive-deps

/**
 * Weathering: grime patches, vertical rain streaks, rising damp near the
 * ground and sun-bleached spots, computed in world space so they don't tile.
 */
export function weather(mat: THREE.MeshStandardMaterial, strength = 1) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vWPos;
float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(wHash(i), wHash(i + vec2(1.0, 0.0)), u.x), mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float wFbm(vec2 p) { float v = 0.0, a = 0.5; for (int k = 0; k < 4; k++) { v += a * wNoise(p); p *= 2.1; a *= 0.5; } return v; }`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
{
  vec2 wp = vWPos.xy + vWPos.zx * 0.7;
  float grime = wFbm(wp * 1.4);
  float streak = wFbm(vec2(vWPos.x * 7.0 + vWPos.z * 7.0, vWPos.y * 0.5));
  float damp = 1.0 - smoothstep(-0.4, 0.8, vWPos.y);
  float dirt = clamp(grime * 0.5 + streak * 0.3 + damp * 0.5 - 0.25, 0.0, 1.0);
  diffuseColor.rgb *= mix(1.0, 0.7, dirt * ${strength.toFixed(2)});
  float bleach = smoothstep(0.62, 0.8, wFbm(wp * 0.45));
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.08, 1.02, 0.94), bleach * 0.45 * ${strength.toFixed(2)});
}`,
      );
  };
  mat.customProgramCacheKey = () => `weather-${strength}`;
  mat.needsUpdate = true;
  return mat;
}

/** Instanced flower heads (petal texture, tinted per flower) — tilted up toward the street. */
export function FlowerHeads({ items }: { items: { p: V3; c: string; s?: number; tilt?: number; spin?: number; n?: V3 }[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const map = useMemo(() => flowerHeadTexture(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      if (it.n) {
        // face outward along the given normal (e.g. around a hydrangea globe)
        o.rotation.set(0, 0, 0);
        o.lookAt(it.p[0] + it.n[0], it.p[1] + it.n[1], it.p[2] + it.n[2]);
        o.rotateZ(it.spin ?? (i * 1.7) % 6.28);
      } else {
        o.rotation.set(-Math.PI / 2 + (it.tilt ?? 0.7), 0, it.spin ?? 0);
      }
      o.scale.setScalar(0.05 * (it.s ?? 1));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      <planeGeometry args={[2, 2]} />
      <meshStandardMaterial map={map} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.7} />
    </instancedMesh>
  );
}
