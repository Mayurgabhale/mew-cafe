"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Box, mats } from "./parts";
import { chalkSpecialTexture, roundSignTexture, sandwichMenuTexture, welcomeBoardTexture } from "./walkTextures";

/*
  Four street boards in front of MEW CAFÉ (street level is y = −0.54):
    1. A-frame chalkboard — today's special, chalk lettering + doodles
    2. Wooden easel — "어서오세요 · welcome to MEW" poster with a line-drawn cat
    3. Cream sandwich board — mini menu with an arrow to the door
    4. Round "photo spot" sign with cat ears, hanging from a wooden post
*/

type V3 = [number, number, number];
const STREET = -0.54;

function useFaceMaterial(tex: THREE.Texture) {
  return useMemo(() => new THREE.MeshStandardMaterial({ map: tex, color: "#cfc6b8", roughness: 1 }), [tex]);
}

/** A-frame (sandwich) board: two hinged panels leaning together. */
function AFrame({ p, rotY = 0, face, frame, w = 0.62, h = 0.95 }: { p: V3; rotY?: number; face: THREE.Texture; frame: THREE.Material; w?: number; h?: number }) {
  const faceMat = useFaceMaterial(face);
  const a = 0.17; // lean angle
  const panel = (side: 1 | -1) => (
    <group position={[0, (Math.cos(a) * h) / 2, (side * Math.sin(a) * h) / 2]} rotation-x={-side * a}>
      {/* frame */}
      <Box p={[0, h / 2 - 0.03, 0]} s={[w, 0.06, 0.035]} m={frame} />
      <Box p={[0, -h / 2 + 0.03, 0]} s={[w, 0.06, 0.035]} m={frame} />
      <Box p={[-w / 2 + 0.03, 0, 0]} s={[0.06, h, 0.035]} m={frame} />
      <Box p={[w / 2 - 0.03, 0, 0]} s={[0.06, h, 0.035]} m={frame} />
      {/* board */}
      <Box p={[0, 0, -side * 0.004]} s={[w - 0.08, h - 0.08, 0.015]} m={frame} />
      {side === 1 && (
        <mesh position={[0, 0, 0.006]} material={faceMat} receiveShadow>
          <planeGeometry args={[w - 0.1, h - 0.1]} />
        </mesh>
      )}
    </group>
  );
  return (
    <group position={p} rotation-y={rotY}>
      {panel(1)}
      {panel(-1)}
      {/* hinge + little chain between the legs */}
      <Box p={[0, Math.cos(a) * h, 0]} s={[w * 0.9, 0.03, 0.03]} m={mats().blackMetal} />
      <mesh position={[0, h * 0.35, 0]}>
        <boxGeometry args={[0.005, 0.005, Math.sin(a) * h * 1.3]} />
        <meshStandardMaterial color="#2A2522" />
      </mesh>
    </group>
  );
}

/** Wooden easel with a poster board and a small ledge. */
function Easel({ p, rotY = 0 }: { p: V3; rotY?: number }) {
  const m = mats();
  const faceMat = useFaceMaterial(welcomeBoardTexture());
  const tilt = 0.12;
  return (
    <group position={p} rotation-y={rotY}>
      {/* front legs (splayed) + back leg */}
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 0.3, 0.78, 0.06]} r={[-tilt, 0, s * 0.08]} s={[0.04, 1.6, 0.035]} m={m.darkWood} />
      ))}
      <Box p={[0, 0.72, -0.28]} r={[0.38, 0, 0]} s={[0.04, 1.5, 0.035]} m={m.darkWood} />
      {/* poster board leaning on the ledge */}
      <group position={[0, 1.02, 0.14]} rotation-x={-tilt}>
        <Box p={[0, 0, -0.012]} s={[0.72, 0.96, 0.025]} m={m.birch} />
        <mesh position={[0, 0, 0.002]} material={faceMat} receiveShadow castShadow>
          <planeGeometry args={[0.66, 0.89]} />
        </mesh>
      </group>
      {/* ledge with a tiny potted succulent */}
      <Box p={[0, 0.52, 0.2]} s={[0.8, 0.035, 0.1]} m={m.darkWood} />
      <mesh position={[0.28, 0.58, 0.2]} material={m.terracotta} castShadow>
        <cylinderGeometry args={[0.04, 0.03, 0.08, 14]} />
      </mesh>
      <mesh position={[0.28, 0.64, 0.2]} castShadow>
        <icosahedronGeometry args={[0.045, 1]} />
        <meshStandardMaterial color="#6F9455" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Round sign with cat ears, hanging on two little chains from a post arm; sways gently. */
function RoundSign({ p, rotY = 0 }: { p: V3; rotY?: number }) {
  const m = mats();
  const tex = useMemo(() => roundSignTexture(), []);
  const swing = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (swing.current) swing.current.rotation.x = Math.sin(clock.elapsedTime * 1.1) * 0.05;
  });
  const R = 0.34;
  return (
    <group position={p} rotation-y={rotY}>
      {/* post + arm + base */}
      <Box p={[0, 1.1, 0]} s={[0.08, 2.2, 0.08]} m={m.darkWood} />
      <Box p={[0.38, 2.12, 0]} s={[0.76, 0.06, 0.06]} m={m.darkWood} />
      <Box p={[0.1, 1.95, 0]} r={[0, 0, Math.PI / 4]} s={[0.04, 0.36, 0.04]} m={m.darkWood} />
      <Box p={[0, 0.04, 0]} s={[0.42, 0.08, 0.42]} m={m.stone} />
      {/* diamond frame above the arm */}
      <group position={[0.42, 2.55, 0]} rotation-z={Math.PI / 4}>
        {[
          [0, 0.26, 0.56, 0.05], [0, -0.26, 0.56, 0.05], [0.26, 0, 0.05, 0.56], [-0.26, 0, 0.05, 0.56],
          [0, 0.13, 0.3, 0.03], [0, -0.13, 0.3, 0.03], [0.13, 0, 0.03, 0.3], [-0.13, 0, 0.03, 0.3],
        ].map(([x, y, w, h], i) => (
          <Box key={i} p={[x, y, 0]} s={[w, h, 0.04]} m={m.darkWood} />
        ))}
      </group>
      {/* hanging disc */}
      <group ref={swing} position={[0.48, 2.09, 0]}>
        {[-0.18, 0.18].map((x) => (
          <mesh key={x} position={[x * 0.9, -0.12, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.24, 4]} />
            <meshStandardMaterial color="#2A2522" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        <group position={[0, -0.24 - R, 0]}>
          <mesh rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[R, R, 0.035, 48]} />
            <meshStandardMaterial color="#C9995E" roughness={0.6} />
          </mesh>
          <mesh position-z={0.019}>
            <circleGeometry args={[R - 0.005, 48]} />
            <meshStandardMaterial map={tex} color="#cfc6b8" roughness={1} transparent />
          </mesh>
          {/* cat ears */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, R * 0.88, 0]} rotation-z={-s * 0.35} castShadow>
              <coneGeometry args={[0.08, 0.15, 3]} />
              <meshStandardMaterial color="#E8A3A8" roughness={0.6} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

export function StreetBoards() {
  const m = mats();
  const chalk = useMemo(() => chalkSpecialTexture(), []);
  const menu = useMemo(() => sandwichMenuTexture(), []);
  const creamFrame = useMemo(() => new THREE.MeshStandardMaterial({ color: "#C9B8A0", roughness: 0.8 }), []);
  return (
    <group>
      {/* left of the steps: welcome easel */}
      <Easel p={[-1.75, STREET, 2.7]} rotY={0.3} />
      {/* right of the steps: chalkboard special, angled toward the street */}
      <AFrame p={[1.65, STREET, 2.6]} rotY={-0.22} face={chalk} frame={m.darkWood} />
      {/* further right: cream mini-menu board pointing to the door */}
      <AFrame p={[2.75, STREET, 2.9]} rotY={-0.4} face={menu} frame={creamFrame} />
      {/* far right: round photo-spot sign on a post */}
      <RoundSign p={[4.0, STREET, 2.4]} rotY={-0.45} />
    </group>
  );
}
