"use client";

import * as THREE from "three";
import { forwardRef, useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { drinkTexture, speckleTexture } from "./textures";

/**
 * A procedurally modelled ceramic cup & saucer (no downloaded GLB).
 * Lathe-turned profiles give a hand-thrown silhouette; two tiny ceramic
 * "ears" on the back of the rim are the only cat reference — subtle, not cute.
 */

export const CUP = { H: 0.74, BASE: 0.34, RIM: 0.56, WALL: 0.032, SAUCER_TOP: 0.048 };

const outerR = (t: number) => CUP.BASE + (CUP.RIM - CUP.BASE) * (1 - Math.pow(1 - t, 2.2));
const yAt = (t: number) => 0.02 + t * (CUP.H - 0.02);

function cupProfile() {
  const { H, BASE, RIM, WALL } = CUP;
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  const pts: THREE.Vector2[] = [v(0.0001, 0.012), v(BASE - 0.05, 0), v(BASE - 0.014, 0.004), v(BASE, 0.02)];
  const N = 48;
  for (let i = 1; i <= N; i++) pts.push(v(outerR(i / N), yAt(i / N)));
  // rolled lip
  pts.push(v(RIM - WALL * 0.12, H + 0.011), v(RIM - WALL * 0.5, H + 0.016), v(RIM - WALL * 0.88, H + 0.009), v(RIM - WALL, H - 0.006));
  for (let i = N; i >= 3; i--) pts.push(v(outerR(i / N) - WALL, yAt(i / N)));
  pts.push(v(0.24, 0.066), v(0.0001, 0.07));
  return pts;
}

function saucerProfile() {
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  return [
    v(0.0001, 0), v(0.42, 0), v(0.46, 0.012), v(0.7, 0.05), v(0.86, 0.085), v(0.886, 0.098),
    v(0.876, 0.109), v(0.84, 0.101), v(0.66, 0.071), v(0.46, 0.052), v(0.38, 0.048), v(0.0001, 0.048),
  ];
}

export interface CupProps {
  glaze?: string;
  drink?: "latte" | "matcha";
  withSaucer?: boolean;
}

export const Cup = forwardRef<THREE.Group, CupProps & Omit<ThreeElements["group"], "ref">>(function Cup(
  { glaze = "#F3ECE1", drink = "latte", withSaucer = true, ...props },
  ref,
) {
  const cupGeo = useMemo(() => new THREE.LatheGeometry(cupProfile(), 128), []);
  const saucerGeo = useMemo(() => new THREE.LatheGeometry(saucerProfile(), 128), []);

  const ceramic = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        map: speckleTexture(glaze),
        roughness: 0.34,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
        sheen: 0.25,
        sheenColor: new THREE.Color("#fff4e6"),
        sheenRoughness: 0.6,
      }),
    [glaze],
  );

  const drinkLevel = CUP.H - 0.085;
  const drinkRadius = outerR((drinkLevel - 0.02) / (CUP.H - 0.02)) - CUP.WALL - 0.002;
  const drinkMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ map: drinkTexture(drink), roughness: drink === "latte" ? 0.22 : 0.55, clearcoat: drink === "latte" ? 0.6 : 0 }),
    [drink],
  );

  const yOffset = withSaucer ? CUP.SAUCER_TOP : 0;
  const earR = CUP.RIM - CUP.WALL * 0.5;

  return (
    <group ref={ref} {...props}>
      {withSaucer && <mesh geometry={saucerGeo} material={ceramic} castShadow receiveShadow />}

      <group position-y={yOffset}>
        <mesh geometry={cupGeo} material={ceramic} castShadow receiveShadow />

        {/* drink surface */}
        <mesh position-y={drinkLevel} rotation-x={-Math.PI / 2} material={drinkMat} receiveShadow>
          <circleGeometry args={[drinkRadius, 96]} />
        </mesh>

        {/* handle */}
        <mesh position={[0.47, yAt(0.55), 0]} rotation-z={-Math.PI / 2} scale={[1.16, 1, 1]} material={ceramic} castShadow>
          <torusGeometry args={[0.16, 0.04, 28, 72, Math.PI]} />
        </mesh>

        {/* tiny ceramic cat ears on the far rim */}
        {[-1, 1].map((s) => {
          const a = -Math.PI / 2 + s * 0.42;
          return (
            <mesh
              key={s}
              position={[Math.cos(a) * earR, CUP.H + 0.045, Math.sin(a) * earR]}
              rotation={[-0.12, -a - Math.PI / 2, s * -0.22]}
              scale={[1, 1, 0.42]}
              material={ceramic}
              castShadow
            >
              <coneGeometry args={[0.058, 0.1, 32, 1]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
});
