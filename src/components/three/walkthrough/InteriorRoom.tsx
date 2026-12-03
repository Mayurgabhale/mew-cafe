"use client";

import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box, Chair, Leaves, SmallCup, Table, mats, vine, type LeafT } from "./parts";
import { menuBoardTexture, neonCupTexture, rand } from "./walkTextures";
import { BudVase, EdisonBulb, PottedPlant, RattanPendant } from "../Interior";
import { Cup } from "../Cup";
import { Steam } from "../Steam";

/*
  Inside MEW CAFÉ: room spans x −4.5…4.5, z 0…−11, y 0…3.3.
  Exposed beams + Edison bulbs, a brick wall (left), diamond-plastered wall
  (right) with a neon sign, a long table under rattan pendants, a memo pillar
  of sticky notes, a cup-cubby shelf and the counter with the menu board.
*/

type V3 = [number, number, number];
const CEIL = 3.3;

function Shell() {
  const m = mats();
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, -5.5]} material={m.floor} receiveShadow>
        <planeGeometry args={[9, 11]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, -1.6]} material={m.jute} receiveShadow>
        <planeGeometry args={[2.2, 1.6]} />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position={[-4.48, CEIL / 2, -5.5]} material={m.brick} receiveShadow>
        <planeGeometry args={[11, CEIL]} />
      </mesh>
      <mesh rotation-y={-Math.PI / 2} position={[4.48, CEIL / 2, -5.5]} material={m.plaster} receiveShadow>
        <planeGeometry args={[11, CEIL]} />
      </mesh>
      <mesh position={[0, CEIL / 2, -11]} material={m.plaster} receiveShadow>
        <planeGeometry args={[9, CEIL]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, CEIL, -5.5]} material={m.ceiling}>
        <planeGeometry args={[9, 11]} />
      </mesh>
      {/* exposed beams */}
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} p={[0, CEIL - 0.09, -0.6 - i * 1.1]} s={[9, 0.18, 0.14]} m={m.beam} />
      ))}
      {[-1.6, 1.6].map((x) => (
        <Box key={x} p={[x, CEIL - 0.22, -5.5]} s={[0.2, 0.16, 11]} m={m.beam} />
      ))}
      {/* timber posts along the brick wall */}
      {[-3, -7].map((z) => (
        <Box key={z} p={[-4.3, CEIL / 2, z]} s={[0.26, CEIL, 0.26]} m={m.darkWood} />
      ))}
    </group>
  );
}

/** Wooden post wrapped in colourful sticky notes. */
function MemoPillar({ p }: { p: V3 }) {
  const m = mats();
  const ref = useRef<THREE.InstancedMesh>(null);
  const COUNT = 170;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const r = rand(1234);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const tones = ["#FBE68A", "#F8C9D4", "#BFD8F2", "#D9B98C", "#CFE6C8", "#FFFFFF", "#F5D9A8"];
    for (let i = 0; i < COUNT; i++) {
      const a = r() * Math.PI * 2;
      const y = 0.75 + Math.pow(r(), 0.8) * 1.6;
      const rad = 0.19 + r() * 0.015;
      o.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      o.rotation.set((r() - 0.5) * 0.4, Math.PI / 2 - a, (r() - 0.5) * 0.7);
      const s = 0.8 + r() * 0.6;
      o.scale.set(s, s * (0.8 + r() * 0.5), 1);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, col.set(tones[Math.floor(r() * tones.length)]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);
  return (
    <group position={p}>
      <mesh position-y={CEIL / 2} material={m.darkWood} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.19, CEIL, 20]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} castShadow>
        <planeGeometry args={[0.12, 0.12]} />
        <meshStandardMaterial roughness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>
      {/* round wire base, like a bin of notes waiting to be pinned */}
      <mesh position-y={0.3}>
        <cylinderGeometry args={[0.36, 0.36, 0.6, 24, 1, true]} />
        <meshStandardMaterial color="#3A2A1F" wireframe />
      </mesh>
    </group>
  );
}

/** Wooden cubby shelf filled with mismatched cups. */
function CupShelf({ p }: { p: V3 }) {
  const m = mats();
  const cols = 5, rows = 6, cw = 0.36, ch = 0.3;
  const cups = useMemo(() => {
    const r = rand(88);
    const tones = ["#F3ECE1", "#A5C9C4", "#E8A3A8", "#F6C744", "#5E7F4A", "#FFFFFF", "#D9B98C", "#7FA6C9"];
    const out: { p: V3; c: string }[] = [];
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++)
        if (r() > 0.2) out.push({ p: [0, 0.05 + j * ch + 0.04, -(i * cw + cw / 2)], c: tones[Math.floor(r() * tones.length)] });
    return out;
  }, []);
  return (
    <group position={p}>
      {Array.from({ length: rows + 1 }, (_, j) => (
        <Box key={`h${j}`} p={[0, j * ch, -(cols * cw) / 2]} s={[0.3, 0.025, cols * cw]} m={m.birch} />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <Box key={`v${i}`} p={[0, (rows * ch) / 2, -i * cw]} s={[0.3, rows * ch, 0.025]} m={m.birch} />
      ))}
      {cups.map((c, i) => (
        <SmallCup key={i} p={c.p} c={c.c} s={1.2} />
      ))}
    </group>
  );
}

function Counter() {
  const m = mats();
  const board = useMemo(() => menuBoardTexture(), []);
  return (
    <group>
      {/* counter body + stone top */}
      <Box p={[0, 0.52, -9.8]} s={[4.6, 1.04, 0.6]} m={m.birch} />
      <Box p={[0, 1.07, -9.8]} s={[4.8, 0.06, 0.72]} m={m.counterTop} />
      {/* espresso machine + grinder */}
      <Box p={[-1.3, 1.32, -9.9]} s={[0.75, 0.44, 0.46]} m={m.metal} />
      <Box p={[-1.3, 1.56, -9.9]} s={[0.78, 0.04, 0.48]} m={m.blackMetal} />
      <mesh position={[-0.6, 1.3, -9.9]} material={m.blackMetal} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.4, 16]} />
      </mesh>
      {[-1.5, -1.3, -1.1].map((x) => (
        <SmallCup key={x} p={[x, 1.6, -9.95]} c="#F3ECE1" />
      ))}
      {/* pastry case */}
      <mesh position={[1.2, 1.3, -9.8]}>
        <boxGeometry args={[1.2, 0.4, 0.5]} />
        <meshStandardMaterial color="#E8F1F2" transparent opacity={0.25} roughness={0.05} depthWrite={false} />
      </mesh>
      {[0.8, 1.05, 1.3, 1.55].map((x, i) => (
        <mesh key={x} position={[x, 1.16, -9.8]} castShadow>
          <boxGeometry args={[0.16, 0.05, 0.12]} />
          <meshStandardMaterial color={i % 2 ? "#C98B4A" : "#E4B36A"} roughness={0.6} />
        </mesh>
      ))}
      {/* menu board in a wooden frame */}
      <group position={[0, 2.3, -10.97]}>
        <mesh>
          <planeGeometry args={[3.4, 1.7]} />
          <meshStandardMaterial map={board} roughness={0.9} />
        </mesh>
        <Box p={[0, 0.89, 0.02]} s={[3.6, 0.08, 0.05]} m={m.darkWood} />
        <Box p={[0, -0.89, 0.02]} s={[3.6, 0.08, 0.05]} m={m.darkWood} />
        <Box p={[-1.76, 0, 0.02]} s={[0.08, 1.86, 0.05]} m={m.darkWood} />
        <Box p={[1.76, 0, 0.02]} s={[0.08, 1.86, 0.05]} m={m.darkWood} />
      </group>
    </group>
  );
}

function NeonCup() {
  const t = useMemo(() => neonCupTexture(), []);
  return (
    <group position={[4.46, 1.75, -5.6]} rotation-y={-Math.PI / 2}>
      <mesh>
        <planeGeometry args={[1.15, 1.15]} />
        <meshBasicMaterial map={t} transparent toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 0.5]} color="#FF9FC0" intensity={2} distance={2.5} decay={2} />
    </group>
  );
}

/** Long shelf above the long table, with pots and trailing ivy. */
function IvyShelf() {
  const m = mats();
  const leaves = useMemo<LeafT[]>(() => {
    const out: LeafT[] = [];
    for (let i = 0; i < 9; i++) {
      const z = -2.9 - i * 0.62;
      if (Math.abs(z + 5.6) < 0.75) continue; // keep the neon sign clear
      out.push(...vine([4.2, 2.5, z], [4.15, 1.9 - (i % 3) * 0.25, z + 0.1], 14, 400 + i, 0.12));
    }
    out.push(...vine([4.3, 2.58, -2.6], [4.3, 2.58, -8.4], 60, 777, 0.18));
    return out;
  }, []);
  return (
    <group>
      <Box p={[4.28, 2.45, -5.6]} s={[0.36, 0.05, 6.2]} m={m.birch} />
      {[-3.2, -4.6, -6.1, -7.6].map((z) => (
        <mesh key={z} position={[4.28, 2.56, z]} material={m.terracotta} castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.16, 16]} />
        </mesh>
      ))}
      <SmallCup p={[4.28, 2.52, -3.9]} c="#A5C9C4" s={1.4} />
      <SmallCup p={[4.28, 2.52, -6.9]} c="#E8A3A8" s={1.4} />
      <Leaves items={leaves} />
    </group>
  );
}

function FloorLamp({ p }: { p: V3 }) {
  const m = mats();
  return (
    <group position={p}>
      <Box p={[0, 0.02, 0]} s={[0.3, 0.04, 0.3]} m={m.metal} />
      <mesh position-y={0.78} material={m.metal}>
        <cylinderGeometry args={[0.015, 0.015, 1.5, 8]} />
      </mesh>
      <mesh position-y={1.6}>
        <cylinderGeometry args={[0.16, 0.28, 0.3, 24, 1, true]} />
        <meshStandardMaterial color="#FBF4E6" emissive="#FFD9A0" emissiveIntensity={0.8} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position-y={1.5} color="#FFD29A" intensity={1.6} distance={3} decay={2} />
    </group>
  );
}

export function InteriorRoom() {
  // Edison bulb grid at slightly different drops
  const bulbs = useMemo(() => {
    const xs = [-3.2, -1.9, -0.5, 0.9];
    const zs = [-1.5, -3.5, -5.5, -7.5, -9.2];
    const out: { p: V3; phase: number }[] = [];
    xs.forEach((x, i) => zs.forEach((z, j) => out.push({ p: [x + (j % 2) * 0.3, 2.35 + ((i * 3 + j * 7) % 5) * 0.1, z], phase: i + j })));
    return out;
  }, []);

  return (
    <group>
      <Shell />

      {/* main warm light */}
      <pointLight position={[0, 2.8, -2.5]} color="#FFC98A" intensity={9} distance={9} decay={2} />
      <pointLight position={[0, 2.8, -6.5]} color="#FFC98A" intensity={9} distance={9} decay={2} />
      <pointLight position={[0, 2.6, -9.6]} color="#FFD7A0" intensity={7} distance={6} decay={2} />

      {bulbs.map((b, i) => (
        <EdisonBulb key={i} position={b.p} cord={CEIL - b.p[1]} phase={b.phase} />
      ))}

      {/* long table under rattan pendants (right side) */}
      <Table p={[2.9, 0, -5.5]} w={1.0} d={5.2} />
      {[-3.6, -4.6, -5.6, -6.6, -7.6].map((z) => (
        <group key={z}>
          <Chair p={[2.1, 0, z]} rotY={Math.PI / 2} />
          <Chair p={[3.7, 0, z]} rotY={-Math.PI / 2} />
        </group>
      ))}
      {[-3.9, -5.5, -7.1].map((z) => (
        <RattanPendant key={z} position={[2.9, 2.05, z]} radius={0.34} cord={CEIL - 2.05} />
      ))}
      <BudVase position={[2.9, 0.78, -4.4]} />
      <BudVase position={[2.9, 0.78, -6.6]} />

      {/* two small tables (left), one with a steaming MEW cup */}
      <Table p={[-2.5, 0, -4.2]} w={0.9} d={0.9} />
      <Chair p={[-2.5, 0, -3.55]} rotY={Math.PI} />
      <Chair p={[-2.5, 0, -4.85]} />
      <Table p={[-2.5, 0, -7.0]} w={0.9} d={0.9} />
      <Chair p={[-2.5, 0, -6.35]} rotY={Math.PI} />
      <Chair p={[-2.5, 0, -7.65]} />
      <group position={[-2.35, 0.78, -4.1]} scale={0.13}>
        <Cup />
        <Steam position={[0, 0.8, 0]} opacity={0.4} />
      </group>
      <BudVase position={[-2.7, 0.78, -6.9]} />

      <MemoPillar p={[-1.3, 0, -2.3]} />
      <CupShelf p={[-4.3, 0.75, -8.0]} />
      <Counter />
      <NeonCup />
      <IvyShelf />
      <FloorLamp p={[-3.9, 0, -5.6]} />

      {/* plants by the windows and the counter */}
      <PottedPlant position={[-3.7, 0, -0.9]} scale={2.6} />
      <PottedPlant position={[3.8, 0, -1.0]} scale={2.2} />
      <PottedPlant position={[-3.9, 0, -10.3]} scale={1.8} />
      <PottedPlant position={[3.9, 0, -10.2]} scale={2.0} />
    </group>
  );
}
