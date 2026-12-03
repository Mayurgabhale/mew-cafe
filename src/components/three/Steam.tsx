"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float k = uv.y * uv.y;
    p.x += sin(uv.y * 3.2 + uTime * 0.6 + uSeed) * 0.12 * k;
    p.z += cos(uv.y * 2.4 + uTime * 0.4 + uSeed) * 0.06 * k;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.22;
    float bend = (fbm(vec2(uv.y * 2.0 + uSeed, t)) - 0.5) * 0.55 * uv.y;
    float x = uv.x - 0.5 - bend;
    float width = mix(0.05, 0.3, uv.y);
    float column = smoothstep(width, 0.0, abs(x));
    float wisps = fbm(vec2(uv.x * 5.0 + uSeed, uv.y * 3.0 - t * 2.4));
    float a = column * smoothstep(0.32, 0.78, wisps);
    a *= smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.4, uv.y);
    gl_FragColor = vec4(vec3(1.0, 0.985, 0.96), a * uOpacity);
  }
`;

/** Three soft, shader-driven steam wisps that always face the camera (Y-axis billboard). */
export function Steam({ position = [0, 0.8, 0] as [number, number, number], opacity = 0.55 }) {
  const group = useRef<THREE.Group>(null);
  const mats = useMemo(
    () =>
      [0, 1, 2].map(
        (i) =>
          new THREE.ShaderMaterial({
            vertexShader: vertex,
            fragmentShader: fragment,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            uniforms: { uTime: { value: 0 }, uSeed: { value: i * 3.7 }, uOpacity: { value: opacity * (1 - i * 0.22) } },
          }),
      ),
    [opacity],
  );

  const world = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    mats.forEach((m) => (m.uniforms.uTime.value = t));
    if (group.current) {
      const cam = state.camera.position;
      group.current.getWorldPosition(world);
      group.current.rotation.y = Math.atan2(cam.x - world.x, cam.z - world.z);
    }
  });

  return (
    <group ref={group} position={position}>
      {mats.map((m, i) => (
        <mesh key={i} material={m} position={[(i - 1) * 0.09, 0.42 + i * 0.05, i * 0.02]} renderOrder={10 + i}>
          <planeGeometry args={[0.55, 0.95, 1, 24]} />
        </mesh>
      ))}
    </group>
  );
}
