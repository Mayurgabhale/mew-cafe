"use client";

import * as THREE from "three";
import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, PresentationControls } from "@react-three/drei";
import { Cup } from "./Cup";
import { stoneTexture } from "./textures";

function Turntable({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.18;
  });
  return <group ref={ref}>{children}</group>;
}

function Plinth() {
  const tex = useMemo(() => stoneTexture(), []);
  return (
    <mesh receiveShadow castShadow position-y={-0.21}>
      <cylinderGeometry args={[1.05, 1.1, 0.42, 96]} />
      <meshStandardMaterial color="#ffffff" map={tex} roughness={0.92} />
    </mesh>
  );
}

/** Product showcase: drag to turn the cup; it otherwise rotates on a slow turntable. */
export default function ShowcaseScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 1.5, 4.6], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, 0.35, 0);
      }}
      aria-hidden
    >
      <hemisphereLight args={["#FFF6EA", "#CDBBA4", 0.7]} />
      <directionalLight position={[-3, 5, 3]} intensity={2.2} color="#FFEBD2" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.2} color="#FFF1DE" position={[-3, 2, 3]} scale={[3, 3, 1]} />
          <Lightformer form="rect" intensity={1} color="#E8EADB" position={[3, 1, 2]} scale={[2, 3, 1]} />
        </Environment>
      </Suspense>

      <PresentationControls global={false} cursor snap polar={[-0.15, 0.25]} azimuth={[-Math.PI, Math.PI]} speed={1.4}>
        <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.35} floatingRange={[0, 0.06]}>
          <Turntable>
            <Cup glaze="#D9D8C3" drink="matcha" position-y={0.02} />
          </Turntable>
        </Float>
        <Plinth />
      </PresentationControls>
      <ContactShadows position={[0, -0.42, 0]} opacity={0.35} scale={5} blur={3} far={1.2} color="#4A332A" />
    </Canvas>
  );
}
