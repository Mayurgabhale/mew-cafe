"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Box, Dots, Leaves, mats, vine, type LeafT } from "./parts";
import { neonSignTexture, openSignTexture, rand } from "./walkTextures";
import { PottedPlant } from "../Interior";

/*
  The street-side façade of MEW CAFÉ (z = 0 plane, street toward +z).
  Wooden gabled front, wire-glass windows, double doors that open with
  scroll progress, stone steps, a neon sign, wisteria, ivy and planters.
  An original design inspired by Seoul neighbourhood cafés.
*/

type V3 = [number, number, number];
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Door({ side, progress }: { side: -1 | 1; progress: React.MutableRefObject<number> }) {
  const m = mats();
  const ref = useRef<THREE.Group>(null);
  const openTex = useMemo(() => openSignTexture(), []);
  useFrame(() => {
    const open = smooth(0.2, 0.36, progress.current);
    // left door (side -1) swings +Y, right door (side 1) swings -Y — both open inward.
    if (ref.current) ref.current.rotation.y = -side * open * 1.45;
  });
  const W = 1.1, H = 2.7;
  const cx = -side * (W / 2); // panel extends from the hinge toward the centre
  return (
    <group ref={ref} position={[side * W, 0, 0.04]}>
      {/* stiles + rails */}
      <Box p={[cx - side * (W / 2 - 0.05), H / 2, 0]} s={[0.1, H, 0.06]} m={m.darkWood} />
      <Box p={[cx + side * (W / 2 - 0.05), H / 2, 0]} s={[0.1, H, 0.06]} m={m.darkWood} />
      <Box p={[cx, H - 0.05, 0]} s={[W, 0.1, 0.06]} m={m.darkWood} />
      <Box p={[cx, 0.35, 0]} s={[W, 0.7, 0.06]} m={m.darkWood} />
      {/* wire glass */}
      <mesh position={[cx, 1.68, 0]} material={m.glass}>
        <planeGeometry args={[W - 0.2, 1.9]} />
      </mesh>
      {/* brass pull handle */}
      <Box p={[-side * (W - 0.14), 1.15, 0.07]} s={[0.025, 0.5, 0.025]} m={m.metal} />
      {/* OPEN plaque on the right-hand door */}
      {side === 1 && (
        <mesh position={[cx, 1.75, 0.045]}>
          <planeGeometry args={[0.52, 0.3]} />
          <meshStandardMaterial map={openTex} roughness={0.7} />
        </mesh>
      )}
    </group>
  );
}

function Window({ x }: { x: number }) {
  const m = mats();
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 1.8, 0.02]} material={m.glass}>
        <planeGeometry args={[3.1, 1.9]} />
      </mesh>
      <Box p={[0, 1.8, 0.05]} s={[0.07, 1.9, 0.08]} m={m.darkWood} />
      <Box p={[0, 0.88, 0.1]} s={[3.2, 0.06, 0.26]} m={m.darkWood} />
    </group>
  );
}

function Gable() {
  const m = mats();
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-5.1, 0);
    s.lineTo(5.1, 0);
    s.lineTo(0, 1.9);
    s.closePath();
    return s;
  }, []);
  const neon = useMemo(() => neonSignTexture(), []);
  const slope = Math.atan2(1.9, 5.1);
  const len = Math.hypot(5.1, 1.9) + 0.5;
  return (
    <group position={[0, 3.6, 0]}>
      <mesh position={[0, 0, 0.12]} material={m.boards} castShadow receiveShadow>
        <shapeGeometry args={[shape]} />
      </mesh>
      {/* roof slopes running back over the café */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * 2.55, 0.98, -5.2]}
          rotation={[0, 0, -s * slope]}
          material={m.roof}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[len, 0.14, 12.6]} />
        </mesh>
      ))}
      {/* fascia boards along the slopes */}
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 2.55, 0.95, 0.95]} r={[0, 0, -s * slope]} s={[len, 0.22, 0.08]} m={m.darkWood} />
      ))}
      {/* neon shop sign */}
      <mesh position={[0, 0.62, 0.16]}>
        <planeGeometry args={[2.9, 0.9]} />
        <meshBasicMaterial map={neon} transparent toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.6, 0.6]} color="#FF8FB4" intensity={2.5} distance={3} decay={2} />
      {/* porch lamp */}
      <mesh position={[0, 1.45, 0.3]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshBasicMaterial color="#FFE3B0" toneMapped={false} />
      </mesh>
    </group>
  );
}

function Planter({ x, w, seed }: { x: number; w: number; seed: number }) {
  const m = mats();
  const flowers = useMemo(() => {
    const r = rand(seed);
    const palette = ["#E8475B", "#F6C744", "#FFFFFF", "#F28AB2", "#F59E3B", "#B95CC9"];
    return Array.from({ length: Math.round(w * 30) }, () => ({
      p: [x + (r() - 0.5) * (w - 0.1), 0.3 + r() * 0.22, 0.75 + (r() - 0.5) * 0.3] as V3,
      c: palette[Math.floor(r() * palette.length)],
      s: 0.8 + r() * 0.8,
    }));
  }, [x, w, seed]);
  const leaves = useMemo<LeafT[]>(() => {
    const r = rand(seed + 9);
    return Array.from({ length: Math.round(w * 26) }, () => ({
      p: [x + (r() - 0.5) * (w - 0.05), 0.25 + r() * 0.2, 0.75 + (r() - 0.5) * 0.35] as V3,
      r: [r() * Math.PI, r() * Math.PI * 2, r() * Math.PI] as V3,
      s: 1 + r() * 0.8,
    }));
  }, [x, w, seed]);
  return (
    <group>
      <Box p={[x, 0.12, 0.75]} s={[w, 0.24, 0.4]} m={m.darkWood} />
      <Dots items={flowers} radius={0.04} />
      <Leaves items={leaves} />
    </group>
  );
}

/** Hanging wisteria: cone-shaped clusters of purple blossoms. */
function Wisteria() {
  const blossoms = useMemo(() => {
    const r = rand(303);
    const tones = ["#9A8BE0", "#B7A6F0", "#7F6CD1", "#C9B9F5"];
    const out: { p: V3; c: string; s: number }[] = [];
    for (let c = 0; c < 11; c++) {
      const cx = -4.35 + c * 0.28 + (r() - 0.5) * 0.1;
      const top = 2.95;
      const len = 0.45 + r() * 0.5;
      for (let j = 0; j < 34; j++) {
        const t = j / 34;
        const a = r() * Math.PI * 2;
        const rad = 0.11 * (1 - t) + 0.015;
        out.push({ p: [cx + Math.cos(a) * rad, top - t * len, 0.32 + Math.sin(a) * rad], c: tones[Math.floor(r() * tones.length)], s: 1 - t * 0.5 });
      }
    }
    return out;
  }, []);
  return <Dots items={blossoms} radius={0.032} />;
}

function Backdrop() {
  // Pale apartment blocks behind the café — a quiet Seoul street feel.
  const blocks = useMemo(() => {
    const r = rand(9);
    const cols = ["#D9D4CC", "#CBD5D3", "#E2D6C6", "#D2C8BC", "#C7D1D6"];
    return Array.from({ length: 12 }, (_, i) => ({
      x: -22 + i * 4 + (r() - 0.5) * 1.5,
      h: 7 + r() * 9,
      w: 3 + r() * 2.5,
      z: -16 - r() * 8,
      c: cols[i % cols.length],
    }));
  }, []);
  return (
    <group>
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 0.5, b.z]}>
          <boxGeometry args={[b.w, b.h, 3]} />
          <meshStandardMaterial color={b.c} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

export function Exterior({ progress }: { progress: React.MutableRefObject<number> }) {
  const m = mats();
  const ivy = useMemo<LeafT[]>(
    () => [
      ...vine([-4.55, 3.3, 0.2], [-4.6, 0.1, 0.25], 70, 11, 0.2),
      ...vine([1.25, 3.2, 0.2], [1.3, 0.9, 0.24], 46, 23, 0.16),
      ...vine([4.55, 3.4, 0.2], [4.6, 0.3, 0.25], 60, 37, 0.2),
      ...vine([-3.0, 3.0, 0.3], [2.6, 3.05, 0.3], 70, 51, 0.14), // garland over the lintel
    ],
    [],
  );

  return (
    <group>
      {/* street + pavement */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.54, 8]} material={m.street} receiveShadow>
        <planeGeometry args={[60, 30]} />
      </mesh>
      <Backdrop />

      {/* stone base and steps up to the door */}
      <Box p={[-3.05, -0.27, 0.65]} s={[3.9, 0.54, 1.3]} m={m.stone} />
      <Box p={[3.05, -0.27, 0.65]} s={[3.9, 0.54, 1.3]} m={m.stone} />
      {[0, 1, 2].map((k) => {
        const h = 0.18 * (k + 1);
        const d = 0.9 - 0.3 * k;
        return <Box key={k} p={[0, -0.54 + h / 2, 0.3 + d / 2]} s={[2.2, h, d]} m={m.stone} />;
      })}

      {/* brick base under the windows */}
      <Box p={[-2.85, 0.43, 0]} s={[3.4, 0.86, 0.24]} m={m.brickFacade} />
      <Box p={[2.85, 0.43, 0]} s={[3.4, 0.86, 0.24]} m={m.brickFacade} />

      {/* posts, lintel, band and top beam */}
      {[-4.55, -1.15, 1.15, 4.55].map((x) => (
        <Box key={x} p={[x, 1.8, 0]} s={[0.22, 3.6, 0.3]} m={m.darkWood} />
      ))}
      <Box p={[0, 2.88, 0]} s={[9.4, 0.26, 0.32]} m={m.darkWood} />
      <mesh position={[0, 3.25, 0.02]} material={m.boards} receiveShadow>
        <planeGeometry args={[9.1, 0.5]} />
      </mesh>
      <Box p={[0, 3.55, 0.02]} s={[10.4, 0.14, 0.36]} m={m.beam} />

      <Window x={-2.85} />
      <Window x={2.85} />
      <Door side={-1} progress={progress} />
      <Door side={1} progress={progress} />
      <Gable />

      {/* greenery */}
      <Wisteria />
      <Leaves items={ivy} />
      <Planter x={-2.85} w={2.8} seed={5} />
      <Planter x={3.2} w={2.2} seed={8} />
      <PottedPlant position={[-1.55, 0, 0.75]} scale={1.6} />
      <PottedPlant position={[1.55, 0, 0.8]} scale={1.3} />
      <PottedPlant position={[-1.4, -0.54, 1.6]} scale={2.2} />
      <PottedPlant position={[4.2, 0, 0.75]} scale={1.8} />

      {/* side wing in old brick with a diamond window */}
      <group position={[6.9, 0, -0.4]}>
        <Box p={[0, 1.5, -3]} s={[4.4, 3.0, 6]} m={m.brick} />
        <Box p={[0, 3.1, -3]} s={[4.8, 0.2, 6.6]} m={m.roof} />
        <group position={[0, 1.9, 0.02]} rotation-z={Math.PI / 4}>
          <Box p={[0, 0, 0]} s={[0.9, 0.9, 0.08]} m={m.darkWood} />
          <mesh position={[0, 0, 0.05]} material={m.glass}>
            <planeGeometry args={[0.7, 0.7]} />
          </mesh>
        </group>
      </group>
      {/* left neighbour wall + hedge */}
      <Box p={[-7.2, 0.8, -1.5]} s={[4.6, 2.6, 3]} m={m.plaster} />
    </group>
  );
}
