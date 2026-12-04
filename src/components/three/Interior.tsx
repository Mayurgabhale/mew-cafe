"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import { glowTexture, linenTexture, plasterTexture, rattanTexture, woodTexture } from "./textures";
import { loadModel, type ModelId } from "./walkthrough/realism";

/** Loads a real scanned model; null until it arrives (or forever if blocked). */
export function useRealModel(id: ModelId) {
  const [obj, setObj] = useState<THREE.Object3D | null>(null);
  useEffect(() => {
    let alive = true;
    loadModel(id)
      .then((g) => alive && setObj(g.clone(true)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [id]);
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
export function RattanPendant({ position, radius = 0.42, cord = 3 }: { position: [number, number, number]; radius?: number; cord?: number }) {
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
          <primitive object={target} position={[0, -3, 0]} />
          <spotLight position-y={0} angle={0.8} penumbra={0.9} intensity={6} distance={6} decay={2} color="#FFCB86" target={target} />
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
export function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  // Prefer a real scanned houseplant; fall back to the drawn one below.
  const pool: { id: ModelId; h: number }[] = [
    { id: "potted_plant_01", h: 0.9 },
    { id: "pachira_aquatica_01", h: 1.25 },
    { id: "potted_plant_04", h: 0.9 },
    { id: "calathea_orbifolia_01", h: 0.75 },
    { id: "anthurium_botany_01", h: 0.8 },
  ];
  const pick = pool[Math.abs(Math.round(position[0] * 7 + position[2] * 13)) % pool.length];
  const real = useRealModel(pick.id);
  if (real)
    return (
      <group position={position} rotation-y={position[0] * 1.7} scale={pick.h * scale}>
        <primitive object={real} />
      </group>
    );
  return <DrawnPlant position={position} scale={scale} />;
}

function DrawnPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.3;
        const h = 0.35 + (i % 3) * 0.12;
        return { a, h, tilt: 0.5 + (i % 3) * 0.18 };
      }),
    [],
  );
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position-y={0.13}>
        <cylinderGeometry args={[0.16, 0.12, 0.26, 32]} />
        <meshStandardMaterial color="#C27A55" roughness={0.9} />
      </mesh>
      <mesh position-y={0.255}>
        <cylinderGeometry args={[0.15, 0.15, 0.01, 32]} />
        <meshStandardMaterial color="#3E2B1E" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position-y={0.26} rotation={[0, l.a, 0]}>
          <mesh position={[0, l.h / 2, 0.02]} rotation-x={l.tilt * 0.4}>
            <cylinderGeometry args={[0.005, 0.007, l.h, 5]} />
            <meshStandardMaterial color="#5E7F4A" />
          </mesh>
          <mesh castShadow position={[0, l.h, 0.12]} rotation-x={l.tilt} scale={[0.11, 0.2, 0.012]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshStandardMaterial color={i % 3 === 0 ? "#6F9455" : "#4F7040"} roughness={0.55} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
