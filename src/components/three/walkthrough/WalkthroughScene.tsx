"use client";

import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerformanceMonitor, Sky, SoftShadows, Stars } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { loadSkyHDRI, upgradeTextures } from "./realism";
import type { MotionValue } from "framer-motion";
import { Exterior } from "./Exterior";
import { InteriorRoom } from "./InteriorRoom";

/*
  The camera path, as scroll progress goes 0 → 1:
    0.00  on the street, looking at the café front
    0.25  climbing the steps — the doors swing open
    0.375 through the doorway
    0.50  past the memo pillar (on the right)
    0.625 along the aisle beside the long table (on the left)
    0.75  toward the counter and menu board
    0.875 turning around…
    1.00  the signature view: from the back of the room toward the bright
          front windows — post + cups left, memo pillar centre, long table
          right, bulbs and rattan overhead
*/
const POS: [number, number, number][] = [
  [0.5, 1.05, 7.6],
  [0.3, 1.2, 5.0],
  [0, 1.45, 2.6],
  [0, 1.6, 0.6],
  [-0.85, 1.6, -1.1],
  [-0.95, 1.6, -3.6],
  [-0.95, 1.6, -6.2],
  [-0.6, 1.55, -8.7],
  [-0.3, 1.5, -9.5],
];
const LOOK: [number, number, number][] = [
  [0.5, 1.55, 0],
  [0.1, 1.8, 0],
  [0, 1.75, -2],
  [-0.3, 1.6, -4.5],
  [0.6, 1.5, -2.8],
  [-2.6, 1.3, -5.6],
  [0, 1.9, -11],
  [3.2, 1.5, -8.4],
  [-0.1, 1.38, 0],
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

type Phase = "morning" | "afternoon" | "golden" | "night";

// Sky colour outside/inside, sun strength + colour, and extra warm interior light per phase.
const LOOKS: Record<Phase, { out: string; inn: string; sun: number; sunColor: string; hemi: number; warm: number; exposure: number; env: number }> = {
  morning: { out: "#EAE4D8", inn: "#DCCDB6", sun: 2.6, sunColor: "#FFE9CC", hemi: 0.7, warm: 2, exposure: 1.1, env: 0.4 },
  afternoon: { out: "#E8E1D4", inn: "#D9C7AE", sun: 2.4, sunColor: "#FFE6C4", hemi: 0.65, warm: 2, exposure: 1.08, env: 0.35 },
  golden: { out: "#E7C79F", inn: "#D2B48E", sun: 2.3, sunColor: "#FFB870", hemi: 0.45, warm: 5, exposure: 1.05, env: 0.3 },
  night: { out: "#141A28", inn: "#2B2119", sun: 0.25, sunColor: "#9FB4FF", hemi: 0.14, warm: 14, exposure: 1.15, env: 0.08 },
};

// Sun direction in the physical sky for each phase (matches the light direction).
const SUN: Record<Phase, [number, number, number]> = {
  morning: [-60, 18, 60],
  afternoon: [-40, 55, 60],
  golden: [-70, 5, 50],
  night: [0, -40, 10],
};

/** Sky, sun and room light follow the café's time of day (and warm up as we go inside). */
function Atmosphere({ smoothed, phase }: { smoothed: React.MutableRefObject<number>; phase: Phase }) {
  const { scene, gl } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const warmA = useRef<THREE.PointLight>(null);
  const warmB = useRef<THREE.PointLight>(null);
  const tmpOut = useMemo(() => new THREE.Color(), []);
  const tmpIn = useMemo(() => new THREE.Color(), []);
  const curOut = useMemo(() => new THREE.Color(LOOKS.afternoon.out), []);
  const curIn = useMemo(() => new THREE.Color(LOOKS.afternoon.inn), []);
  const curSun = useMemo(() => new THREE.Color(LOOKS.afternoon.sunColor), []);
  const tmpSun = useMemo(() => new THREE.Color(), []);
  const level = useRef({ sun: 2.6, hemi: 0.75, warm: 0, exposure: 1.08, env: 0.85 });

  useFrame((_, dt) => {
    const L = LOOKS[phase];
    const a = 1 - Math.exp(-1.6 * Math.min(dt, 0.05)); // ~1.5 s fade between moods
    curOut.lerp(tmpOut.set(L.out), a);
    curIn.lerp(tmpIn.set(L.inn), a);
    curSun.lerp(tmpSun.set(L.sunColor), a);
    const lv = level.current;
    lv.sun += (L.sun - lv.sun) * a;
    lv.hemi += (L.hemi - lv.hemi) * a;
    lv.warm += (L.warm - lv.warm) * a;
    lv.exposure += (L.exposure - lv.exposure) * a;
    lv.env += (L.env - lv.env) * a;
    scene.environmentIntensity = lv.env;

    const k = THREE.MathUtils.smoothstep(smoothed.current, 0.3, 0.5); // 0 outside → 1 inside
    if (scene.background instanceof THREE.Color) scene.background.copy(curOut).lerp(curIn, k);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(curOut);
    if (sun.current) {
      sun.current.intensity = lv.sun * (1 - k * 0.5);
      sun.current.color.copy(curSun);
    }
    if (hemi.current) hemi.current.intensity = lv.hemi * (1 - k * 0.3);
    if (warmA.current) warmA.current.intensity = lv.warm;
    if (warmB.current) warmB.current.intensity = lv.warm;
    gl.toneMappingExposure = lv.exposure;
  });

  return (
    <>
      {/* physically based sky (no download) + stars after dark */}
      <Sky
        distance={70}
        sunPosition={SUN[phase]}
        turbidity={phase === "golden" ? 9 : 8}
        rayleigh={phase === "golden" ? 2.6 : phase === "night" ? 0.4 : 0.55}
        mieCoefficient={0.006}
        mieDirectionalG={0.86}
      />
      {phase === "night" && <Stars radius={60} depth={8} count={2500} factor={2.2} saturation={0} fade speed={0.4} />}
      <hemisphereLight ref={hemi} args={["#FFEBD2", "#9C7A58", 0.7]} />
      <ambientLight intensity={0.18} color="#FFE6C7" />
      {/* extra bulb warmth for golden hour / night */}
      <pointLight ref={warmA} position={[0, 2.6, -3]} color="#FFB868" intensity={0} distance={10} decay={2} />
      <pointLight ref={warmB} position={[0, 2.6, -7.5]} color="#FFB868" intensity={0} distance={10} decay={2} />
      <directionalLight
        ref={sun}
        position={[-7.5, 6.5, 9]}
        intensity={2.6}
        color="#FFF0DA"
        castShadow
        shadow-mapSize={[4096, 4096]}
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

/** Streams the scanned textures + sky HDRI in after the first frame. */
function Realism() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const id = window.setTimeout(() => {
      upgradeTextures(gl.capabilities.getMaxAnisotropy());
      loadSkyHDRI()
        .then((t) => {
          scene.environment = t;
        })
        .catch(() => {});
    }, 400);
    return () => clearTimeout(id);
  }, [gl, scene]);
  return null;
}

/** Camera-like finish: ambient occlusion, glowing bulbs/neon, vignette, filmic tone. */
function Effects() {
  const { gl } = useThree();
  useEffect(() => {
    const prev = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping; // the ToneMapping effect below takes over
    return () => {
      gl.toneMapping = prev;
    };
  }, [gl]);
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO aoRadius={0.9} intensity={3.4} distanceFalloff={0.8} quality="medium" />
      <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.82} luminanceSmoothing={0.2} />
      <Vignette offset={0.28} darkness={0.5} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export default function WalkthroughScene({
  scroll,
  active = true,
  phase = "afternoon",
  onReady,
}: { scroll: MotionValue<number>; active?: boolean; phase?: Phase; onReady?: () => void }) {
  const smoothed = useRef(0);
  const [dpr, setDpr] = useState(() => (typeof window === "undefined" ? 1.5 : Math.min(2, window.devicePixelRatio || 1.5)));
  const [hq, setHq] = useState(true); // effects switch off automatically on slow GPUs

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
      <PerformanceMonitor
        onDecline={() => setDpr(1.25)}
        onIncline={() => setDpr(Math.min(2, window.devicePixelRatio || 1.5))}
        flipflops={3}
        onFallback={() => setHq(false)}
      />
      <SoftShadows size={22} samples={12} focus={0.6} />
      <Realism />
      <Atmosphere smoothed={smoothed} phase={phase} />
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2} color="#FFF1DE" position={[-5, 4, 5]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#F5F0E8" position={[5, 3, 4]} scale={[4, 3, 1]} />
          <Lightformer form="circle" intensity={1.4} color="#FFC98A" position={[0, 4, -5]} scale={3} />
        </Environment>
      </Suspense>

      <Exterior progress={smoothed} />
      {/* contact shadows ground the boards, pots and planters on the pavement + stone base */}
      <ContactShadows position={[0, -0.535, 2.4]} scale={[13, 5]} resolution={1024} opacity={0.55} blur={2.4} far={1.6} frames={40} color="#2A1D15" />
      <ContactShadows position={[0, 0.006, 0.7]} scale={[9.6, 1.3]} resolution={1024} opacity={0.5} blur={2} far={1.2} frames={40} color="#2A1D15" />
      <InteriorRoom />

      <Rig scroll={scroll} smoothed={smoothed} />
      {hq && <Effects />}
    </Canvas>
  );
}
