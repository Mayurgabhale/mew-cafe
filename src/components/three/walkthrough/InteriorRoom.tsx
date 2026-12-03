"use client";

import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box, Chair, Dots, Leaves, SmallCup, Table, mats, vine, type LeafT } from "./parts";
import { menuBoardTexture, neonCupTexture, rand } from "./walkTextures";
import { BudVase, EdisonBulb, PottedPlant, RattanPendant } from "../Interior";
import { Cup } from "../Cup";
import { Steam } from "../Steam";

/*
  Inside MEW CAFÉ — room spans x −4.5…4.5, z 0 (front glass) … −11 (back).
  The layout is composed for the final "turn around" shot, which looks from
  the back of the room toward the bright front windows:

    view-left  (+x): wooden post + cup cubbies in the foreground, a brick nook
                     with the menu board above it, floor lamp, plants
    centre         : sticky-note memo pillar in front of the glass, a table
                     with a linen runner in the foreground
    view-right (−x): the long table with green + birch chairs under three
                     rattan domes, diamond-plastered wall, neon cup sign,
                     high shelf with trailing ivy
    overhead       : dark exposed joists, lots of Edison bulbs, one big rattan
*/

type V3 = [number, number, number];
const CEIL = 3.3;

function Shell() {
  const m = mats();
  return (
    <group>
      {/* floor + jute rug */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, -5.5]} material={m.floor} receiveShadow>
        <planeGeometry args={[9, 11]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0.3, 0.006, -4.6]} material={m.jute} receiveShadow>
        <planeGeometry args={[2.4, 5.4]} />
      </mesh>

      {/* +x wall: brick toward the front, teal panel toward the back */}
      <mesh rotation-y={-Math.PI / 2} position={[4.48, CEIL / 2, -2.8]} material={m.brick} receiveShadow>
        <planeGeometry args={[5.6, CEIL]} />
      </mesh>
      <mesh rotation-y={-Math.PI / 2} position={[4.48, CEIL / 2, -8.3]} material={m.teal} receiveShadow>
        <planeGeometry args={[5.4, CEIL]} />
      </mesh>
      {/* −x wall: diamond hand-plaster */}
      <mesh rotation-y={Math.PI / 2} position={[-4.48, CEIL / 2, -5.5]} material={m.plaster} receiveShadow>
        <planeGeometry args={[11, CEIL]} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, CEIL / 2, -11]} material={m.plaster} receiveShadow>
        <planeGeometry args={[9, CEIL]} />
      </mesh>

      {/* dark ceiling with dense exposed joists + two girders */}
      <mesh rotation-x={Math.PI / 2} position={[0, CEIL, -5.5]} material={m.ceiling}>
        <planeGeometry args={[9, 11]} />
      </mesh>
      {Array.from({ length: 20 }, (_, i) => (
        <Box key={i} p={[0, CEIL - 0.08, -0.3 - i * 0.55]} s={[9, 0.16, 0.09]} m={m.beam} />
      ))}
      {[-1.4, 1.6].map((x) => (
        <Box key={x} p={[x, CEIL - 0.26, -5.5]} s={[0.24, 0.22, 11]} m={m.beam} />
      ))}
      {/* inside of the front: header over the glass */}
      <Box p={[0, 3.0, -0.16]} s={[9, 0.6, 0.12]} m={m.darkWood} />
    </group>
  );
}

/** Wooden post wrapped in colourful sticky notes, on a round wire base. */
function MemoPillar({ p }: { p: V3 }) {
  const m = mats();
  const ref = useRef<THREE.InstancedMesh>(null);
  const COUNT = 200;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const r = rand(1234);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const tones = ["#FBE68A", "#F8C9D4", "#BFD8F2", "#D9B98C", "#CFE6C8", "#FFFFFF", "#F5D9A8", "#D2B48C"];
    for (let i = 0; i < COUNT; i++) {
      const a = r() * Math.PI * 2;
      // denser toward the bottom, flaring out like the real thing
      const t = Math.pow(r(), 0.7);
      const y = 0.75 + t * 1.75;
      const rad = 0.19 + (1 - t) * 0.07 + r() * 0.02;
      o.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      o.rotation.set((r() - 0.2) * 0.6, Math.PI / 2 - a, (r() - 0.5) * 0.8);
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
      <mesh position-y={0.35}>
        <cylinderGeometry args={[0.42, 0.42, 0.7, 28, 1, true]} />
        <meshStandardMaterial color="#3A2A1F" wireframe />
      </mesh>
      <mesh position-y={0.7} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.2, 0.42, 28]} />
        <meshStandardMaterial color="#4A332A" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Tall birch cubby shelf of mismatched cups (open toward −x). */
function CupShelf({ p, cols = 6, rows = 8 }: { p: V3; cols?: number; rows?: number }) {
  const m = mats();
  const cw = 0.36, ch = 0.3;
  const cups = useMemo(() => {
    const r = rand(88);
    const tones = ["#F3ECE1", "#A5C9C4", "#E8A3A8", "#F6C744", "#5E7F4A", "#FFFFFF", "#D9B98C", "#7FA6C9", "#C27A55"];
    const out: { p: V3; c: string }[] = [];
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++)
        if (r() > 0.18) out.push({ p: [-0.02, j * ch + 0.055, -(i * cw + cw / 2)], c: tones[Math.floor(r() * tones.length)] });
    return out;
  }, [cols, rows]);
  return (
    <group position={p}>
      {Array.from({ length: rows + 1 }, (_, j) => (
        <Box key={`h${j}`} p={[0, j * ch, -(cols * cw) / 2]} s={[0.3, 0.025, cols * cw]} m={m.birch} />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <Box key={`v${i}`} p={[0, (rows * ch) / 2, -i * cw]} s={[0.3, rows * ch, 0.025]} m={m.birch} />
      ))}
      <Box p={[0.15, (rows * ch) / 2, -(cols * cw) / 2]} s={[0.02, rows * ch, cols * cw]} m={m.darkWood} />
      {cups.map((c, i) => (
        <SmallCup key={i} p={c.p} c={c.c} s={1.25} />
      ))}
    </group>
  );
}

/** The brick nook on the left: wall, menu board above, a bar ledge and a stool. */
function BrickNook() {
  const m = mats();
  const board = useMemo(() => menuBoardTexture(), []);
  return (
    <group>
      {/* brick partition facing the room (both faces brick) */}
      <Box p={[3.55, CEIL / 2, -3.3]} s={[1.9, CEIL, 0.24]} m={m.brick} />
      {/* big timber post at the nook's edge */}
      <Box p={[2.55, CEIL / 2, -3.45]} s={[0.3, CEIL, 0.3]} m={m.darkWood} />
      {/* header beam + menu board over the nook */}
      <Box p={[3.5, 2.45, -3.5]} s={[2.0, 0.12, 0.3]} m={m.darkWood} />
      <group position={[3.5, 2.86, -3.44]} rotation-y={Math.PI}>
        <mesh position-z={0.03}>
          <planeGeometry args={[1.8, 0.7]} />
          <meshStandardMaterial map={board} roughness={0.9} />
        </mesh>
        <Box p={[0, 0, 0]} s={[1.9, 0.8, 0.04]} m={m.birch} />
      </group>
      {/* little bar ledge with a green-seat stool */}
      <Box p={[3.55, 0.95, -3.65]} s={[1.5, 0.05, 0.4]} m={m.tableTop} />
      <group position={[3.4, 0, -4.25]}>
        <mesh position-y={0.32} material={m.birch}>
          <cylinderGeometry args={[0.025, 0.03, 0.64, 8]} />
        </mesh>
        <Box p={[0, 0.66, 0]} s={[0.38, 0.05, 0.38]} m={m.cushion} />
      </group>
      {/* hanging basket of pink flowers */}
      <group position={[3.0, 2.15, -3.75]}>
        <mesh position-y={0.25}>
          <cylinderGeometry args={[0.004, 0.004, 0.5, 4]} />
          <meshBasicMaterial color="#3A2A1F" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.18, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#E9DFCC" roughness={1} side={THREE.DoubleSide} />
        </mesh>
        <Dots
          radius={0.035}
          items={Array.from({ length: 26 }, (_, i) => ({
            p: [Math.cos(i * 2.4) * 0.14, 0.02 + (i % 3) * 0.03, Math.sin(i * 2.4) * 0.14] as V3,
            c: i % 3 ? "#F28AB2" : "#E8475B",
          }))}
        />
        <Leaves items={vine([0.1, 0, 0.05], [0.12, -0.45, 0.08], 12, 61, 0.14)} />
      </group>
    </group>
  );
}

/** Round wooden side table on a coiled-spring base. */
function SpringTable({ p }: { p: V3 }) {
  const m = mats();
  return (
    <group position={p}>
      <mesh position-y={0.62} material={m.tableTop} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.12, 24]} />
      </mesh>
      <mesh position-y={0.3} castShadow>
        <torusKnotGeometry args={[0.07, 0.012, 64, 6, 1, 8]} />
        <meshStandardMaterial color="#2A2522" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position-y={0.3} scale={[1, 3.2, 1]}>
        <torusGeometry args={[0.08, 0.012, 6, 24]} />
        <meshStandardMaterial color="#2A2522" metalness={0.6} roughness={0.4} />
      </mesh>
      <Box p={[0, 0.74, 0]} s={[0.34, 0.12, 0.22]} m={m.birch} />
      <Leaves items={vine([-0.12, 0.84, 0], [0.12, 0.92, 0], 14, 71, 0.16)} />
    </group>
  );
}

function FloorLamp({ p }: { p: V3 }) {
  const m = mats();
  return (
    <group position={p}>
      <mesh position-y={0.03} material={m.metal}>
        <cylinderGeometry args={[0.16, 0.18, 0.05, 20]} />
      </mesh>
      <mesh position-y={0.85} material={m.metal}>
        <cylinderGeometry args={[0.013, 0.013, 1.65, 8]} />
      </mesh>
      <mesh position-y={1.75}>
        <cylinderGeometry args={[0.16, 0.3, 0.3, 24, 1, true]} />
        <meshStandardMaterial color="#FFFBF3" emissive="#FFE2B8" emissiveIntensity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position-y={1.65} color="#FFD29A" intensity={1.8} distance={3} decay={2} />
    </group>
  );
}

function NeonCup({ p }: { p: V3 }) {
  const t = useMemo(() => neonCupTexture(), []);
  return (
    <group position={p} rotation-y={Math.PI / 2}>
      <mesh>
        <planeGeometry args={[1.2, 1.2]} />
        <meshBasicMaterial map={t} transparent toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 0.5]} color="#FF9FC0" intensity={2} distance={2.5} decay={2} />
    </group>
  );
}

/** High shelf along the plaster wall: pots, cups, a birdcage planter and trailing ivy. */
function HighShelf() {
  const m = mats();
  const leaves = useMemo<LeafT[]>(() => {
    const out: LeafT[] = [];
    for (let i = 0; i < 11; i++) {
      const z = -0.8 - i * 0.68;
      if (Math.abs(z + 4.0) < 0.75) continue; // keep the neon clear
      out.push(...vine([-4.2, 2.5, z], [-4.15, 1.9 - (i % 3) * 0.3, z + 0.08], 14, 400 + i, 0.12));
    }
    out.push(...vine([-4.3, 2.62, -0.6], [-4.3, 2.62, -8.4], 70, 777, 0.2));
    return out;
  }, []);
  return (
    <group>
      <Box p={[-4.28, 2.45, -4.6]} s={[0.4, 0.05, 8]} m={m.birch} />
      <Box p={[-4.28, 2.3, -4.6]} s={[0.4, 0.04, 8]} m={m.birch} />
      {[-1.2, -2.6, -5.2, -6.6, -7.9].map((z) => (
        <mesh key={z} position={[-4.28, 2.56, z]} material={m.terracotta} castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.16, 16]} />
        </mesh>
      ))}
      {[-1.8, -3.4, -5.8, -7.2].map((z, i) => (
        <SmallCup key={z} p={[-4.28, 2.52, z]} c={["#A5C9C4", "#FFFFFF", "#E8A3A8", "#F3ECE1"][i]} s={1.4} />
      ))}
      <Leaves items={leaves} />
    </group>
  );
}

function BackCounter() {
  const m = mats();
  const board = useMemo(() => menuBoardTexture(), []);
  return (
    <group>
      <Box p={[0, 0.52, -10.35]} s={[4.6, 1.04, 0.56]} m={m.birch} />
      <Box p={[0, 1.07, -10.35]} s={[4.8, 0.06, 0.68]} m={m.counterTop} />
      <Box p={[-1.3, 1.32, -10.45]} s={[0.75, 0.44, 0.42]} m={m.metal} />
      <Box p={[-1.3, 1.56, -10.45]} s={[0.78, 0.04, 0.44]} m={m.blackMetal} />
      <mesh position={[-0.6, 1.3, -10.45]} material={m.blackMetal} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.4, 16]} />
      </mesh>
      <mesh position={[1.2, 1.3, -10.35]}>
        <boxGeometry args={[1.2, 0.4, 0.5]} />
        <meshStandardMaterial color="#E8F1F2" transparent opacity={0.25} roughness={0.05} depthWrite={false} />
      </mesh>
      {[0.8, 1.05, 1.3, 1.55].map((x, i) => (
        <mesh key={x} position={[x, 1.16, -10.35]} castShadow>
          <boxGeometry args={[0.16, 0.05, 0.12]} />
          <meshStandardMaterial color={i % 2 ? "#C98B4A" : "#E4B36A"} roughness={0.6} />
        </mesh>
      ))}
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

export function InteriorRoom() {
  const m = mats();

  // Lots of Edison bulbs at varied drops, densest toward the windows.
  const bulbs = useMemo(() => {
    const r = rand(2024);
    const out: { p: V3; phase: number }[] = [];
    for (let i = 0; i < 26; i++) {
      const z = -0.7 - Math.pow(r(), 1.4) * 8.5;
      const x = -1.6 + r() * 3.8;
      out.push({ p: [x, 2.2 + r() * 0.6, z], phase: i * 0.7 });
    }
    return out;
  }, []);

  const doorIvy = useMemo(() => vine([1.18, 2.7, -0.18], [1.2, 0.05, -0.2], 90, 515, 0.16), []);

  return (
    <group>
      <Shell />

      {/* daylight pouring in through the front glass + warm room light */}
      <directionalLight position={[0, 2.2, 6]} intensity={1.1} color="#F4FBFF" />
      <pointLight position={[0, 2.8, -2.4]} color="#FFC98A" intensity={10} distance={9} decay={2} />
      <pointLight position={[-1.5, 2.7, -5.5]} color="#FFC98A" intensity={9} distance={9} decay={2} />
      <pointLight position={[0.5, 2.6, -9.2]} color="#FFD7A0" intensity={8} distance={7} decay={2} />

      {bulbs.map((b, i) => (
        <EdisonBulb key={i} position={b.p} cord={CEIL - b.p[1]} phase={b.phase} />
      ))}

      {/* big rattan dome (top-centre of the final shot) + three over the long table */}
      <RattanPendant position={[-0.5, 2.5, -5.2]} radius={0.62} cord={CEIL - 2.5} />
      {[-1.8, -3.1, -4.4].map((z) => (
        <RattanPendant key={z} position={[-2.35, 2.25, z]} radius={0.32} cord={CEIL - 2.25} />
      ))}

      {/* long table (view-right): green chairs on the aisle side, birch on the wall side */}
      <Table p={[-2.4, 0, -4.6]} w={0.95} d={5.6} runner={false} />
      <mesh position={[-2.4, 0.779, -4.6]} rotation-x={-Math.PI / 2} material={m.checkLinen} receiveShadow>
        <planeGeometry args={[0.5, 5.7]} />
      </mesh>
      {[-2.4, -3.5, -4.6, -5.7, -6.8].map((z) => (
        <group key={z}>
          <Chair p={[-1.65, 0, z]} rotY={-Math.PI / 2} green />
          <Chair p={[-3.15, 0, z]} rotY={Math.PI / 2} />
        </group>
      ))}
      <BudVase position={[-2.4, 0.78, -3.0]} />
      <BudVase position={[-2.4, 0.78, -5.6]} />
      {[-2.0, -4.0, -6.2].map((z) => (
        <SmallCup key={z} p={[-2.55, 0.82, z]} c="#B7A6F0" />
      ))}

      {/* table near the pillar */}
      <Table p={[0.75, 0, -2.9]} w={0.85} d={1.2} />
      <Chair p={[0.1, 0, -2.9]} rotY={Math.PI / 2} />
      <Chair p={[1.4, 0, -2.9]} rotY={-Math.PI / 2} />
      <BudVase position={[0.75, 0.78, -2.6]} />

      {/* foreground table with a steaming MEW cup */}
      <Table p={[0.25, 0, -7.4]} w={0.95} d={1.3} />
      <Chair p={[-0.42, 0, -7.4]} rotY={Math.PI / 2} />
      <Chair p={[0.92, 0, -7.4]} rotY={-Math.PI / 2} />
      <group position={[0.38, 0.78, -7.15]} scale={0.13}>
        <Cup />
        <Steam position={[0, 0.8, 0]} opacity={0.4} />
      </group>
      <SmallCup p={[0.05, 0.82, -7.7]} c="#FFFFFF" />

      <MemoPillar p={[-0.1, 0, -1.6]} />
      <Leaves items={doorIvy} />

      {/* view-left: brick nook, post, lamp, plants, spring table, cup cubbies, teal wall */}
      <BrickNook />
      <FloorLamp p={[2.15, 0, -4.7]} />
      <PottedPlant position={[2.85, 0, -4.35]} scale={2.4} />
      <SpringTable p={[2.25, 0, -4.05]} />
      <Box p={[3.35, CEIL / 2, -8.8]} s={[0.3, CEIL, 0.3]} m={m.darkWood} />
      <CupShelf p={[3.4, 0.25, -6.3]} cols={6} rows={8} />

      {/* view-right: neon cup sign + high shelf */}
      <NeonCup p={[-4.46, 1.65, -4.0]} />
      <HighShelf />

      {/* plants by the windows */}
      <PottedPlant position={[-3.9, 0, -0.8]} scale={2.4} />
      <PottedPlant position={[3.9, 0, -0.8]} scale={2.0} />
      <PottedPlant position={[1.8, 0, -1.0]} scale={1.6} />

      <BackCounter />
    </group>
  );
}
