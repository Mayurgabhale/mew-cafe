"use client";

import * as THREE from "three";
import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { Exterior } from "./Exterior";
import { InteriorRoom } from "./InteriorRoom";

/*
  The camera path, as scroll progress goes 0 → 1:
    0.00  on the street, looking at the café front
    0.20  climbing the steps — the doors start to swing open
    0.40  through the doorway
    0.55  past the memo pillar
    0.75  along the long table under the rattan lamps
    1.00  at the counter, facing the menu board
*/
const POS: [number, number, number][] = [
  [0, 1.15, 8.2],
  [0.35, 1.25, 5.2],
  [0, 1.45, 2.6],
  [0, 1.6, 0.7],
  [0, 1.6, -1.2],
  [-0.2, 1.55, -3.3],
  [0.3, 1.6, -5.8],
  [0, 1.65, -7.7],
];
const LOOK: [number, number, number][] = [
  [0, 2.2, 0],
  [0, 2.0, 0],
  [0, 1.75, -2],
  [0, 1.6, -5],
  [-0.9, 1.45, -4.5],
  [1.4, 1.5, -6.5],
  [0.6, 1.8, -10],
  [0, 2.15, -11],
];

const BG = "#E8E2D6";

function Rig({ scroll, smoothed }: { scroll: MotionValue<number>; smoothed: React.MutableRefObject<number> }) {
  const { camera, pointer } = useThree();
  const pos = useMemo(() => new THREE.CatmullRomCurve3(POS.map((v) => new THREE.Vector3(...v)), false, "centripetal"), []);
  const look = useMemo(() => new THREE.CatmullRomCurve3(LOOK.map((v) => new THREE.Vector3(...v)), false, "centripetal"), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const l = useMemo(() => new THREE.Vector3(), []);
  const lookNow = useRef(new THREE.Vector3(...LOOK[0]));

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    smoothed.current = THREE.MathUtils.damp(smoothed.current, scroll.get(), 3.2, d);
    const t = THREE.MathUtils.clamp(smoothed.current, 0, 1);
    pos.getPoint(t, p);
    look.getPoint(t, l);

    // gentle breathing + look-around with the mouse ("explore" the room)
    const time = state.clock.elapsedTime;
    p.y += Math.sin(time * 0.7) * 0.012;
    l.x += pointer.x * 1.1;
    l.y += pointer.y * 0.5;

    camera.position.copy(p);
    lookNow.current.lerp(l, 1 - Math.exp(-5 * d));
    camera.lookAt(lookNow.current);
  });
  return null;
}

/** Warm the sky slightly as we go inside (the street gets dimmer behind us). */
function Atmosphere({ smoothed }: { smoothed: React.MutableRefObject<number> }) {
  const { scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const outside = useMemo(() => new THREE.Color(BG), []);
  const inside = useMemo(() => new THREE.Color("#D9C7AE"), []);
  useFrame(() => {
    const k = THREE.MathUtils.smoothstep(smoothed.current, 0.3, 0.5);
    if (scene.background instanceof THREE.Color) scene.background.copy(outside).lerp(inside, k);
    if (sun.current) sun.current.intensity = THREE.MathUtils.lerp(2.6, 1.2, k);
    if (hemi.current) hemi.current.intensity = THREE.MathUtils.lerp(0.75, 0.45, k);
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#FFF4E6", "#8B6A4A", 0.75]} />
      <ambientLight intensity={0.18} color="#FFE6C7" />
      <directionalLight
        ref={sun}
        position={[-6, 9, 9]}
        intensity={2.6}
        color="#FFF0DA"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={40}
      />
    </>
  );
}

export default function WalkthroughScene({
  scroll,
  active = true,
  onReady,
}: { scroll: MotionValue<number>; active?: boolean; onReady?: () => void }) {
  const smoothed = useRef(0);
  const [dpr, setDpr] = useState(1.5);

  return (
    <Canvas
      shadows
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: POS[0], fov: 52, near: 0.05, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        scene.background = new THREE.Color(BG);
        scene.fog = new THREE.Fog(BG, 22, 48);
        requestAnimationFrame(() => onReady?.());
      }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
      <Atmosphere smoothed={smoothed} />
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2} color="#FFF1DE" position={[-5, 4, 5]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#F5F0E8" position={[5, 3, 4]} scale={[4, 3, 1]} />
          <Lightformer form="circle" intensity={1.4} color="#FFC98A" position={[0, 4, -5]} scale={3} />
        </Environment>
      </Suspense>

      <Exterior progress={smoothed} />
      <InteriorRoom />

      <Rig scroll={scroll} smoothed={smoothed} />
    </Canvas>
  );
}
