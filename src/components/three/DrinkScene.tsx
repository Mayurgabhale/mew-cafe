"use client";

import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PresentationControls, RoundedBox } from "@react-three/drei";
import { ices, layersFor, type Layer, type Recipe } from "@/data/drinkBuilder";
import { Steam } from "./Steam";

/*
  "Build your drink" 3D scene: a tall glass on a stone coaster. When the
  recipe changes, the glass drains, then the new drink pours in layer by
  layer (with a stream from above and a soft blended band between layers).
  Ice drops in and bobs; toppings land last. Drag to turn the glass.
*/

const FLOOR = 0.12; // inside bottom of the glass
const INNER_H = 1.6; // usable height
const rIn = (y: number) => 0.41 + 0.067 * (y / 1.8);

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function Glass() {
  const geo = useMemo(() => {
    const v = (x: number, y: number) => new THREE.Vector2(x, y);
    const pts = [v(0.0001, 0), v(0.44, 0), v(0.56, 1.8), v(0.565, 1.81), v(0.53, 1.8), v(0.41, FLOOR), v(0.0001, FLOOR)];
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  return (
    <mesh geometry={geo} renderOrder={5}>
      <meshPhysicalMaterial
        color="#ffffff"
        transparent
        opacity={0.22}
        roughness={0.04}
        metalness={0}
        clearcoat={1}
        clearcoatRoughness={0.03}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

const unitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 64, 1);

const sumTo = (h: number[], n: number) => h.slice(0, n).reduce((a, b) => a + b, 0);

/** One liquid layer; reads live heights from a ref so pouring never re-renders React. */
function LiquidLayer({ color, index, heights, top }: { color: string; index: number; heights: React.MutableRefObject<number[]>; top?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const height = heights.current[index] ?? 0;
    const h = Math.max(0.0001, height);
    const mid = FLOOR + sumTo(heights.current, index) + h / 2;
    const r = rIn(mid) - 0.006;
    m.scale.set(r / 0.5, h, r / 0.5);
    m.position.y = mid;
    m.visible = height > 0.002;
    if (top) m.rotation.z = Math.sin(clock.elapsedTime * 2.2) * 0.006;
  });
  return (
    <mesh ref={ref} geometry={unitCyl} renderOrder={2} visible={false}>
      <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.4} transparent opacity={0.96} />
    </mesh>
  );
}

/** Soft blended band where two layers meet (milk clouding into matcha, etc.). */
function Band({ a, b, index, heights }: { a: string; b: string; index: number; heights: React.MutableRefObject<number[]> }) {
  const ref = useRef<THREE.Mesh>(null);
  const color = useMemo(() => new THREE.Color(a).lerp(new THREE.Color(b), 0.5), [a, b]);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const y = FLOOR + sumTo(heights.current, index + 1);
    const show = Math.min(1, (heights.current[index + 1] ?? 0) / 0.06);
    const r = rIn(y) - 0.003;
    m.position.y = y;
    m.scale.set(r / 0.5, Math.max(0.0001, 0.09 * show), r / 0.5);
    m.visible = show > 0.05;
  });
  return (
    <mesh ref={ref} geometry={unitCyl} visible={false} renderOrder={3}>
      <meshPhysicalMaterial color={color} roughness={0.3} transparent opacity={0.85} />
    </mesh>
  );
}

interface Cube { x: number; z: number; y: number; vy: number; delay: number; rot: number }

function Ice({ count, surface }: { count: number; surface: React.MutableRefObject<number> }) {
  const cubes = useRef<Cube[]>([]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useEffect(() => {
    const r = seeded(count * 97 + 13);
    cubes.current = Array.from({ length: count }, (_, i) => ({
      x: (r() - 0.5) * 0.4,
      z: (r() - 0.5) * 0.4,
      y: 3 + i * 0.5,
      vy: 0,
      delay: 0.25 + i * 0.18,
      rot: r() * Math.PI,
    }));
  }, [count]);
  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05);
    cubes.current.forEach((c, i) => {
      const g = refs.current[i];
      if (!g) return;
      if (c.delay > 0) {
        c.delay -= d;
        g.visible = false;
        return;
      }
      g.visible = true;
      const rest = Math.max(FLOOR + 0.12, FLOOR + surface.current - 0.09 - (i % 3) * 0.11);
      c.vy -= 9 * d;
      c.y += c.vy * d;
      if (c.y < rest) {
        // splash down, then bob on the surface
        c.y = rest;
        c.vy = Math.abs(c.vy) > 0.6 ? -c.vy * 0.25 : 0;
      }
      if (c.vy === 0) c.y = rest + Math.sin(clock.elapsedTime * 1.6 + i) * 0.008;
      g.position.set(c.x, c.y, c.z);
      g.rotation.set(c.rot, c.rot * 0.6 + clock.elapsedTime * 0.05, 0.3);
    });
  });
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <group key={`${count}-${i}`} ref={(el) => { refs.current[i] = el; }} visible={false}>
          <RoundedBox args={[0.2, 0.2, 0.2]} radius={0.035} smoothness={3} renderOrder={4}>
            <meshPhysicalMaterial color="#F2FAFF" transparent opacity={0.55} roughness={0.08} clearcoat={1} />
          </RoundedBox>
        </group>
      ))}
    </>
  );
}

function Topping({ kind, base, surface, ready }: { kind: Recipe["topping"]; base: Recipe["base"]; surface: React.MutableRefObject<number>; ready: boolean }) {
  const group = useRef<THREE.Group>(null);
  const appear = useRef(0);
  const parts = useMemo(() => {
    const r = seeded(kind.length * 31 + 7);
    if (kind === "cream")
      return Array.from({ length: 16 }, (_, i) => {
        const a = r() * Math.PI * 2, rad = r() * 0.32;
        return { p: [Math.cos(a) * rad, 0.06 + r() * 0.16 + (i < 4 ? 0.1 : 0), Math.sin(a) * rad] as [number, number, number], s: 0.11 + r() * 0.07 };
      });
    return [];
  }, [kind]);
  const dust = useMemo(() => {
    const r = seeded(base.length * 17 + 3);
    return Array.from({ length: 70 }, () => {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.36;
      return [Math.cos(a) * rad, r() * 0.02, Math.sin(a) * rad] as [number, number, number];
    });
  }, [base]);
  const boba = useMemo(() => {
    const r = seeded(42);
    return Array.from({ length: 28 }, () => {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.32;
      return [Math.cos(a) * rad, FLOOR + 0.05 + r() * 0.22, Math.sin(a) * rad] as [number, number, number];
    });
  }, []);

  useFrame((_, dt) => {
    appear.current = THREE.MathUtils.damp(appear.current, ready ? 1 : 0, 5, dt);
    if (group.current) {
      group.current.position.y = FLOOR + surface.current + (1 - appear.current) * 0.6;
      group.current.scale.setScalar(Math.max(0.001, appear.current));
    }
  });

  if (kind === "boba")
    return (
      <group>
        {boba.map((p, i) => (
          <mesh key={i} position={p} renderOrder={1}>
            <sphereGeometry args={[0.05, 14, 10]} />
            <meshPhysicalMaterial color="#3A2318" roughness={0.15} clearcoat={1} />
          </mesh>
        ))}
      </group>
    );

  return (
    <group ref={group}>
      {kind === "cream" && (
        <>
          {parts.map((c, i) => (
            <mesh key={i} position={c.p} scale={c.s}>
              <sphereGeometry args={[1, 18, 14]} />
              <meshStandardMaterial color="#FFFDF6" roughness={0.6} />
            </mesh>
          ))}
          {(base === "matcha" || base === "hojicha" || base === "chai") &&
            dust.slice(0, 40).map((p, i) => (
              <mesh key={`d${i}`} position={[p[0] * 0.8, 0.3 + p[1], p[2] * 0.8]}>
                <sphereGeometry args={[0.012, 5, 4]} />
                <meshStandardMaterial color={base === "matcha" ? "#6E8A3E" : "#8B5E3C"} />
              </mesh>
            ))}
        </>
      )}
      {kind === "cinnamon" &&
        dust.map((p, i) => (
          <mesh key={i} position={[p[0], 0.005 + p[1] * 0.3, p[2]]}>
            <sphereGeometry args={[0.011, 5, 4]} />
            <meshStandardMaterial color="#8B4E2B" />
          </mesh>
        ))}
      {kind === "strawberry" &&
        [0, 1, 2].map((i) => (
          <group key={i} position={[Math.cos(i * 2.1) * 0.22, 0.05 + i * 0.03, Math.sin(i * 2.1) * 0.22]} rotation={[0.5 + i * 0.3, i, 0.2]}>
            <mesh>
              <cylinderGeometry args={[0.12, 0.12, 0.03, 24]} />
              <meshStandardMaterial color="#D63A4A" roughness={0.4} />
            </mesh>
            <mesh position-y={0.016}>
              <cylinderGeometry args={[0.075, 0.075, 0.002, 20]} />
              <meshStandardMaterial color="#F6B8BF" roughness={0.6} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

function Drink({ recipe }: { recipe: Recipe }) {
  const target = useMemo(() => layersFor(recipe), [recipe]);
  const key = target.map((l) => `${l.color}:${l.amount}`).join("|");
  const [shown, setShown] = useState<Layer[]>(target);
  const heights = useRef<number[]>([0, 0, 0]);
  const phase = useRef<"drain" | "fill">("fill");
  const lastKey = useRef(key);
  const surface = useRef(0);
  const [done, setDone] = useState(false);
  const stream = useRef<THREE.Mesh>(null);
  const streamMat = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => {
    if (key !== lastKey.current) {
      lastKey.current = key;
      phase.current = "drain";
      setDone(false);
    }
  }, [key]);

  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05);
    const h = heights.current;
    let pouring = -1;
    if (phase.current === "drain") {
      let total = 0;
      for (let i = 0; i < h.length; i++) {
        h[i] = Math.max(0, h[i] - 2.4 * d * (h[i] / Math.max(0.001, h.reduce((a, b) => a + b, 0))));
        total += h[i];
      }
      if (total < 0.01) {
        h.fill(0);
        phase.current = "fill";
        setShown(target);
      }
    } else {
      for (let i = 0; i < shown.length; i++) {
        const goal = shown[i].amount * INNER_H;
        if (h[i] < goal - 0.001) {
          h[i] = Math.min(goal, h[i] + 0.9 * d);
          pouring = i;
          break;
        }
      }
      if (pouring === -1 && !done && phase.current === "fill") setDone(true);
    }
    surface.current = h.reduce((a, b) => a + b, 0);

    // pour stream from above
    if (stream.current && streamMat.current) {
      const on = pouring >= 0;
      stream.current.visible = on;
      if (on) {
        const topY = FLOOR + surface.current;
        const len = 3.2 - topY;
        stream.current.scale.set(1 + Math.sin(clock.elapsedTime * 30) * 0.08, len, 1);
        stream.current.position.y = topY + len / 2;
        streamMat.current.color.set(shown[pouring].color);
      }
    }
  });

  return (
    <group>
      {shown.map((l, i) => (
        <LiquidLayer key={`${l.color}-${i}`} color={l.color} index={i} heights={heights} top={i === shown.length - 1} />
      ))}
      {shown.slice(1).map((l, i) => (
        <Band key={`b${i}-${l.color}`} a={shown[i].color} b={l.color} index={i} heights={heights} />
      ))}
      <mesh ref={stream} position={[0.04, 2, 0]} visible={false}>
        <cylinderGeometry args={[0.03, 0.04, 1, 12]} />
        <meshStandardMaterial ref={streamMat} roughness={0.2} />
      </mesh>
      <Ice count={recipe.temp === "hot" ? 0 : ices.find((x) => x.id === recipe.ice)!.cubes} surface={surface} />
      <Topping kind={recipe.topping} base={recipe.base} surface={surface} ready={done} />
      {recipe.temp === "iced" ? (
        <mesh position={[0.2, 1.55, 0.05]} rotation-z={-0.2} renderOrder={6}>
          <cylinderGeometry args={[0.045, 0.045, 2.5, 20, 1, true]} />
          <meshStandardMaterial color="#E8A3A8" roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
      ) : (
        done && <Steam position={[0, 1.9, 0]} opacity={0.6} />
      )}
    </group>
  );
}

export default function DrinkScene({ recipe, active = true }: { recipe: Recipe; active?: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 1.7, 5.2], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, 1.05, 0);
      }}
      aria-hidden
    >
      <hemisphereLight args={["#FFF6EA", "#CDBBA4", 0.75]} />
      <directionalLight position={[-3, 5, 4]} intensity={2.2} color="#FFEBD2" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[3, 2, -3]} intensity={1.2} color="#E8F0FF" />
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3} color="#FFF5E8" position={[-3, 2, 3]} scale={[2, 4, 1]} />
          <Lightformer form="rect" intensity={2} color="#FFFFFF" position={[3, 2, 2]} scale={[1, 4, 1]} />
          <Lightformer form="rect" intensity={1} color="#F2B866" position={[0, 4, -3]} scale={[4, 1, 1]} />
        </Environment>
      </Suspense>
      <PresentationControls global={false} cursor snap polar={[-0.1, 0.2]} azimuth={[-0.8, 0.8]} speed={1.3}>
        <group position-y={0.02}>
          <Drink recipe={recipe} />
          <Glass />
        </group>
        <mesh position-y={-0.03} receiveShadow castShadow>
          <cylinderGeometry args={[0.85, 0.88, 0.06, 64]} />
          <meshStandardMaterial color="#D6C4AD" roughness={0.9} />
        </mesh>
      </PresentationControls>
      <ContactShadows position={[0, -0.06, 0]} opacity={0.4} scale={4} blur={2.6} far={1.5} color="#4A332A" />
    </Canvas>
  );
}
