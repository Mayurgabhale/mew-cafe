"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import { glowTexture, linenTexture, plasterTexture, rattanTexture, woodTexture } from "./textures";
import { loadModel, USE_SCANNED_PLANTS, type ModelId } from "./walkthrough/realism";
import { broadLeafTexture } from "./walkthrough/walkTextures";

/** Loads a real scanned model; null until it arrives (or forever if blocked). */
export function useRealModel(id: ModelId, enabled = true) {
  const [obj, setObj] = useState<THREE.Object3D | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    loadModel(id)
      .then((g) => alive && setObj(g.clone(true)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [id, enabled]);
  return obj;
}

/* Cozy-café set pieces, all procedural: wooden table + linen runner, plaster
   wall, Edison bulbs, a rattan pendant, a bud vase of yellow flowers and a
   small potted plant — the furniture vocabulary of a Seoul neighbourhood café. */

export function WoodTable() {
  const wood = useMemo(() => {
    const t = woodTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1.4, 1);
    return t;
  }, []);
  const linen = useMemo(() => {
    const t = linenTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 4);
    return t;
  }, []);
  return (
    <group>
      <mesh receiveShadow castShadow position-y={-0.07}>
        <boxGeometry args={[5.4, 0.14, 3.2]} />
        <meshStandardMaterial map={wood} roughness={0.62} bumpMap={wood} bumpScale={0.25} />
      </mesh>
      {/* linen runner, slightly draped */}
      <mesh receiveShadow rotation-x={-Math.PI / 2} position={[0.05, 0.002, 0]}>
        <planeGeometry args={[1.15, 3.2]} />
        <meshStandardMaterial map={linen} roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} receiveShadow position={[0.05, -0.08, s * 1.6]}>
          <boxGeometry args={[1.15, 0.16, 0.004]} />
          <meshStandardMaterial map={linen} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export function PlasterWall({ z = -3.4 }: { z?: number }) {
  const tex = useMemo(() => {
    const t = plasterTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(3, 1.6);
    return t;
  }, []);
  return (
    <mesh position={[0, 2, z]} receiveShadow>
      <planeGeometry args={[18, 9]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
}

/** Edison bulb on a cord with a billboard bloom. Optionally emits real light. */
export function EdisonBulb({
  position,
  cord = 3,
  light = false,
  phase = 0,
}: { position: [number, number, number]; cord?: number; light?: boolean; phase?: number }) {
  const group = useRef<THREE.Group>(null);
  const glow = useMemo(() => glowTexture(), []);
  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = Math.sin(clock.elapsedTime * 0.6 + phase) * 0.025;
  });
  return (
    <group position={[position[0], position[1] + cord, position[2]]}>
      <group ref={group}>
        <mesh position-y={-cord / 2}>
          <cylinderGeometry args={[0.004, 0.004, cord, 6]} />
          <meshBasicMaterial color="#2A221D" />
        </mesh>
        <group position-y={-cord}>
          <mesh position-y={0.03}>
            <cylinderGeometry args={[0.022, 0.022, 0.06, 16]} />
            <meshStandardMaterial color="#3A2A1F" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position-y={-0.06} scale={[1, 1.35, 1]}>
            <sphereGeometry args={[0.055, 24, 16]} />
            <meshStandardMaterial color="#FFE6B8" emissive="#FFB861" emissiveIntensity={2.6} toneMapped={false} transparent opacity={0.95} />
          </mesh>
          <Billboard position-y={-0.06}>
            <mesh>
              <planeGeometry args={[0.7, 0.7]} />
              <meshBasicMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={0.85} />
            </mesh>
          </Billboard>
          {light && <pointLight position-y={-0.06} color="#FFC27A" intensity={2.2} distance={4.5} decay={2} />}
        </group>
      </group>
    </group>
  );
}

/** Woven rattan dome pendant with a warm bulb inside. */
export function RattanPendant({ position, radius = 0.42, cord = 3, light = true }: { position: [number, number, number]; radius?: number; cord?: number; light?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const tex = useMemo(() => rattanTexture(), []);
  const glow = useMemo(() => glowTexture(), []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.4) * 0.015;
  });
  return (
    <group position={[position[0], position[1] + cord, position[2]]}>
      <group ref={ref}>
        <mesh position-y={-cord / 2}>
          <cylinderGeometry args={[0.005, 0.005, cord, 6]} />
          <meshBasicMaterial color="#2A221D" />
        </mesh>
        <group position-y={-cord}>
          <mesh castShadow>
            <sphereGeometry args={[radius, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial map={tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.85} emissive="#C9853F" emissiveIntensity={0.25} />
          </mesh>
          <mesh position-y={0.02}>
            <sphereGeometry args={[0.07, 16, 12]} />
            <meshBasicMaterial color="#FFE3B0" toneMapped={false} />
          </mesh>
          <Billboard position-y={-0.02}>
            <mesh>
              <planeGeometry args={[1.4, 1.4]} />
              <meshBasicMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={0.6} />
            </mesh>
          </Billboard>
          {light && (
            <>
              <primitive object={target} position={[0, -3, 0]} />
              <spotLight position-y={0} angle={0.8} penumbra={0.9} intensity={6} distance={6} decay={2} color="#FFCB86" target={target} />
            </>
          )}
        </group>
      </group>
    </group>
  );
}

/** Small glass bud vase with a few yellow blooms (as on every table in the café). */
export function BudVase({ position }: { position: [number, number, number] }) {
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", transmission: 0.95, roughness: 0.05, thickness: 0.05, ior: 1.45, transparent: true }),
    [],
  );
  const blooms = useMemo(
    () => [
      { p: [0.0, 0.42, 0.0], s: 0.045 },
      { p: [0.05, 0.36, 0.03], s: 0.038 },
      { p: [-0.045, 0.34, -0.02], s: 0.035 },
      { p: [0.02, 0.3, -0.05], s: 0.03 },
    ] as { p: [number, number, number]; s: number }[],
    [],
  );
  return (
    <group position={position}>
      <mesh material={glass} position-y={0.09} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 0.18, 32, 1, true]} />
      </mesh>
      <mesh position-y={0.06}>
        <cylinderGeometry args={[0.04, 0.055, 0.1, 24]} />
        <meshStandardMaterial color="#DDE7D4" transparent opacity={0.35} roughness={0.1} />
      </mesh>
      {blooms.map((b, i) => (
        <group key={i}>
          <mesh position={[b.p[0] / 2, b.p[1] / 2 + 0.06, b.p[2] / 2]} rotation={[b.p[2] * 3, 0, -b.p[0] * 3]}>
            <cylinderGeometry args={[0.003, 0.003, b.p[1], 5]} />
            <meshStandardMaterial color="#5E7F4A" />
          </mesh>
          <mesh position={[b.p[0], b.p[1] + 0.06, b.p[2]]} castShadow scale={[1, 0.6, 1]}>
            <icosahedronGeometry args={[b.s, 1]} />
            <meshStandardMaterial color="#F6C744" roughness={0.7} emissive="#7A5200" emissiveIntensity={0.08} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Terracotta pot with broad tropical leaves. */
export function PottedPlant({
  position,
  scale = 1,
  height,
  model,
}: { position: [number, number, number]; scale?: number; height?: number; model?: ModelId }) {
  // Prefer a real scanned houseplant; fall back to the drawn one below.
  // relative heights so every plant reads at a believable real-world size
  const pool: { id: ModelId; rel: number }[] = [
    { id: "potted_plant_01", rel: 1 },
    { id: "potted_plant_04", rel: 1 },
    { id: "calathea_orbifolia_01", rel: 0.75 },
    { id: "anthurium_botany_01", rel: 0.8 },
  ];
  const auto = pool[Math.abs(Math.round(position[0] * 7 + position[2] * 13)) % pool.length];
  const pick = model ? { id: model, rel: 1 } : auto;
  const metres = height ?? 0.48 * scale * pick.rel; // height in metres
  const real = useRealModel(pick.id, USE_SCANNED_PLANTS);
  if (real)
    return (
      <group position={position} rotation-y={position[0] * 1.7} scale={metres}>
        <primitive object={real} />
      </group>
    );
  return <DrawnPlant position={position} scale={scale} />;
}

/** Bent leaf blade: base at the origin, curving back along its length and cupped across. */
const leafGeo = (() => {
  const g = new THREE.PlaneGeometry(1, 1, 6, 14);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, -0.42 * y * y + 0.16 * x * x * (1 + y));
  }
  g.computeVertexNormals();
  return g;
})();

let _leafMats: THREE.MeshStandardMaterial[] | null = null;
const leafMats = () =>
  (_leafMats ??= [0, 1, 2].map(
    (v) =>
      new THREE.MeshStandardMaterial({
        map: broadLeafTexture(v),
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.55,
        metalness: 0,
      }),
  ));

const potGeo = (() => {
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  return new THREE.LatheGeometry(
    [v(0.0001, 0), v(0.11, 0), v(0.13, 0.02), v(0.155, 0.2), v(0.175, 0.205), v(0.18, 0.25), v(0.17, 0.26), v(0.155, 0.25), v(0.0001, 0.235)],
    48,
  );
})();
const potMat = new THREE.MeshStandardMaterial({ color: "#C27A55", roughness: 0.92 });
const soilMat = new THREE.MeshStandardMaterial({ color: "#3A2A1E", roughness: 1 });
const stemMat = new THREE.MeshStandardMaterial({ color: "#5E7A3E", roughness: 0.7 });

/** Organic potted plant: terracotta pot, soil, curved stems and textured, bent leaves. */
function DrawnPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const leaves = useMemo(() => {
    let seed = Math.abs(Math.round(position[0] * 97 + position[2] * 61)) + 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const n = 15;
    return Array.from({ length: n }, (_, i) => {
      const a = i * 2.399 + r() * 0.4; // golden-angle spiral
      const ring = i / n;
      const stemH = 0.12 + (1 - ring) * 0.3 + r() * 0.08;
      const out = 0.03 + ring * 0.09;
      const base = new THREE.Vector3(Math.cos(a) * out, 0.24 + stemH, Math.sin(a) * out);
      const stem = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.24, 0),
        new THREE.Vector3(Math.cos(a) * out * 0.4, 0.24 + stemH * 0.6, Math.sin(a) * out * 0.4),
        base,
      ]);
      return {
        a,
        base,
        stem,
        len: 0.26 + r() * 0.2 + (1 - ring) * 0.08,
        tilt: 0.35 + ring * 0.75 + r() * 0.2,
        twist: (r() - 0.5) * 0.5,
        mat: leafMats()[i % 3],
      };
    });
  }, [position]);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={potGeo} material={potMat} castShadow receiveShadow />
      <mesh position-y={0.24} rotation-x={-Math.PI / 2} material={soilMat}>
        <circleGeometry args={[0.16, 32]} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i}>
          <mesh material={stemMat} castShadow>
            <tubeGeometry args={[l.stem, 8, 0.006, 5, false]} />
          </mesh>
          <group position={l.base} rotation={[0, -l.a + Math.PI / 2, 0]}>
            <mesh geometry={leafGeo} material={l.mat} rotation={[l.tilt, 0, l.twist]} scale={[l.len * 0.5, l.len, l.len]} castShadow />
          </group>
        </group>
      ))}
    </group>
  );
}
