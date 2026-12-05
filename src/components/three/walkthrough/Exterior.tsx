"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Box, FlowerHeads, Leaves, mats, vine, type LeafT } from "./parts";
import { neonSignTexture, openSignTexture, rand, wisteriaTexture } from "./walkTextures";
import { useRealModel } from "../Interior";
import { USE_SCANNED_PLANTS } from "./realism";
import { StreetBoards } from "./Boards";
import { BananaPlant, DappleGobo, HydrangeaBush, LeafyTree, SideWalls } from "./Garden";

/*
  The street-side façade of MEW CAFÉ (z = 0 plane, street toward +z).
  Wooden gabled front, wire-glass windows, double doors that open with
  scroll progress, stone steps, a neon sign, wisteria, ivy and planters.
  An original design inspired by Seoul neighbourhood cafés.
*/

type V3 = [number, number, number];
const STREET = -0.54;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Door({ side, progress }: { side: -1 | 1; progress: React.MutableRefObject<number> }) {
  const m = mats();
  const ref = useRef<THREE.Group>(null);
  const openTex = useMemo(() => openSignTexture(), []);
  const ang = useRef(0);
  const vel = useRef(0);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    // the right-hand door leads by a beat, like someone pushing it open
    const open = smooth(side === 1 ? 0.19 : 0.215, side === 1 ? 0.33 : 0.36, progress.current);
    const target = open * 1.42;
    // spring-damper: doors have weight, overshoot a touch and settle
    vel.current += ((target - ang.current) * 38 - vel.current * 7.5) * d;
    ang.current += vel.current * d;
    // left door (side -1) swings +Y, right door (side 1) swings -Y — both open inward.
    if (ref.current) ref.current.rotation.y = -side * ang.current;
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
      {/* glass pane (transmission + reflections) under the wire lattice */}
      <mesh position={[cx, 1.68, -0.006]} material={m.glassPane}>
        <planeGeometry args={[W - 0.2, 1.9]} />
      </mesh>
      {/* small-pane wooden grid (muntins) */}
      <Box p={[cx, 1.68, 0.012]} s={[0.03, 1.9, 0.03]} m={m.darkWood} />
      {[2.05, 2.4].map((y) => (
        <Box key={y} p={[cx, y, 0.012]} s={[W - 0.2, 0.03, 0.03]} m={m.darkWood} />
      ))}
      <Box p={[cx, 1.6, 0.012]} s={[W - 0.2, 0.045, 0.035]} m={m.darkWood} />
      {/* long brass pull handle */}
      <mesh position={[-side * (W - 0.16), 1.25, 0.075]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.7, 12]} />
        <meshStandardMaterial color="#C9A25A" metalness={0.9} roughness={0.28} />
      </mesh>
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
      <mesh position={[0, 1.8, 0.012]} material={m.glassPane}>
        <planeGeometry args={[3.1, 1.9]} />
      </mesh>
      <Box p={[0, 1.8, 0.05]} s={[0.07, 1.9, 0.08]} m={m.darkWood} />
      <Box p={[0, 2.32, 0.05]} s={[3.1, 0.05, 0.06]} m={m.darkWood} />
      {[-1.03, -0.52, 0.52, 1.03].map((dx) => (
        <Box key={dx} p={[dx, 2.53, 0.05]} s={[0.03, 0.42, 0.04]} m={m.darkWood} />
      ))}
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

/** Real scanned flowers (periwinkle + gazania) lined up in a planter box. */
function RealFlowers({ x, w }: { x: number; w: number }) {
  const peri = useRealModel("periwinkle_plant");
  const gaz = useRealModel("flower_gazania");
  const items = useMemo(() => {
    if (!peri) return null;
    const flower = gaz ?? peri;
    const r = rand(Math.round(x * 100) + 17);
    const n = Math.max(3, Math.round(w / 0.32));
    return Array.from({ length: n }, (_, i) => {
      const useGaz = i % 3 === 1;
      return {
        obj: (useGaz ? flower : peri).clone(true),
        p: [x - w / 2 + 0.18 + i * ((w - 0.36) / Math.max(1, n - 1)), 0.22, 0.75 + (r() - 0.5) * 0.12] as V3,
        s: useGaz ? 0.28 + r() * 0.06 : 0.34 + r() * 0.08,
        ry: r() * Math.PI * 2,
      };
    });
  }, [peri, gaz, x, w]);
  if (!items) return null;
  return (
    <group>
      {items.map((it, i) => (
        <group key={i} position={it.p} rotation-y={it.ry} scale={it.s}>
          <primitive object={it.obj} />
        </group>
      ))}
    </group>
  );
}

function Planter({ x, w, seed }: { x: number; w: number; seed: number }) {
  const m = mats();
  const flowers = useMemo(() => {
    const r = rand(seed);
    const palette = ["#E8475B", "#F6C744", "#FFFFFF", "#F7A8C4", "#F59E3B", "#C79BE0", "#FFFFFF", "#F28AB2"];
    return Array.from({ length: Math.round(w * 38) }, () => ({
      p: [x + (r() - 0.5) * (w - 0.1), 0.32 + r() * 0.2, 0.75 + (r() - 0.5) * 0.3] as V3,
      c: palette[Math.floor(r() * palette.length)],
      s: 0.7 + r() * 0.7,
      tilt: 0.5 + r() * 0.6,
      spin: r() * Math.PI * 2,
    }));
  }, [x, w, seed]);
  const leaves = useMemo<LeafT[]>(() => {
    const r = rand(seed + 9);
    return Array.from({ length: Math.round(w * 70) }, () => ({
      p: [x + (r() - 0.5) * (w - 0.02), 0.24 + r() * 0.24, 0.75 + (r() - 0.5) * 0.42] as V3,
      r: [r() * Math.PI, r() * Math.PI * 2, r() * Math.PI] as V3,
      s: 1 + r() * 0.8,
    }));
  }, [x, w, seed]);
  const peri = useRealModel("periwinkle_plant", USE_SCANNED_PLANTS);
  return (
    <group>
      <Box p={[x, 0.12, 0.75]} s={[w, 0.24, 0.4]} m={m.darkWood} />
      {/* soil */}
      <mesh position={[x, 0.235, 0.75]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[w - 0.06, 0.34]} />
        <meshStandardMaterial color="#3E2B1E" roughness={1} />
      </mesh>
      {peri ? (
        <RealFlowers x={x} w={w} />
      ) : (
        <>
          <Leaves items={leaves} />
          <FlowerHeads items={flowers} />
        </>
      )}
    </group>
  );
}

/** Hanging wisteria: drooping racemes painted floret-by-floret on crossed cards, gently swaying. */
function Wisteria() {
  const tex = useMemo(() => wisteriaTexture(), []);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8 }),
    [tex],
  );
  const racemes = useMemo(() => {
    const r = rand(303);
    return Array.from({ length: 28 }, (_, i) => ({
      x: -4.4 + i * 0.11 + (r() - 0.5) * 0.06,
      z: 0.24 + (r() - 0.5) * 0.18,
      len: 0.6 + r() * 0.85,
      rot: r() * Math.PI,
      phase: r() * 6,
    }));
  }, []);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    racemes.forEach((rc, i) => {
      const g = refs.current[i];
      if (g) g.rotation.z = Math.sin(clock.elapsedTime * 0.9 + rc.phase) * 0.04;
    });
  });
  return (
    <group>
      {racemes.map((rc, i) => (
        <group key={i} ref={(el) => { refs.current[i] = el; }} position={[rc.x, 2.98, rc.z]}>
          {[0, Math.PI / 2].map((ry) => (
            <mesh key={ry} material={mat} position-y={-rc.len / 2} rotation-y={rc.rot + ry}>
              <planeGeometry args={[rc.len * 0.36, rc.len]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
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
      ...vine([-4.55, 3.3, 0.2], [-4.6, 0.1, 0.25], 180, 11, 0.32),
      ...vine([-4.5, 3.2, 0.26], [-4.55, 0.6, 0.3], 120, 12, 0.26),
      ...vine([1.25, 3.2, 0.2], [1.3, 0.9, 0.24], 110, 23, 0.24),
      ...vine([4.55, 3.4, 0.2], [4.6, 0.3, 0.25], 160, 37, 0.32),
      ...vine([4.5, 3.3, 0.26], [4.55, 0.8, 0.3], 110, 38, 0.26),
      ...vine([-3.0, 3.0, 0.3], [2.6, 3.05, 0.3], 190, 51, 0.22), // garland over the lintel
      ...vine([-3.0, 3.05, 0.34], [2.6, 3.0, 0.34], 120, 52, 0.18),
      // trailing strands spilling down from the garland
      ...Array.from({ length: 14 }, (_, i) => {
        const x = -2.9 + i * 0.4;
        if (Math.abs(x) < 1.2) return [] as LeafT[]; // keep the doorway clear
        return vine([x, 3.0, 0.32], [x + 0.05, 2.55 - (i % 4) * 0.12, 0.36], 16, 300 + i, 0.12);
      }).flat(),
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
      {/* pink hydrangeas spilling over the sandstone planters */}
      <HydrangeaBush p={[-3.15, 0, 0.75]} w={2.7} d={0.7} seed={3} />
      <HydrangeaBush p={[2.75, 0, 0.75]} w={2.2} d={0.7} seed={7} />
      {/* big banana-leaf plants in terracotta, flanking the doors */}
      <BananaPlant p={[-1.55, -0.54, 1.25]} height={1.75} seed={2} />
      <BananaPlant p={[1.55, 0, 0.7]} height={1.25} seed={5} />
      <BananaPlant p={[4.15, 0, 0.75]} height={1.45} seed={9} />

      {/* aesthetic street boards in front of the café */}
      <StreetBoards />

      {/* surroundings: cream wall (left), brick garden wall (right), street tree, dappled shade */}
      <SideWalls />
      <LeafyTree p={[8.6, STREET, -2.4]} />
      <DappleGobo />
    </group>
  );
}
