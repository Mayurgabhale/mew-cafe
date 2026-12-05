"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

/**
 * Free exploration inside the café: drag (mouse or touch) to look around,
 * WASD / arrow keys — or the on-screen arrows — to walk. Movement stays
 * inside the room and around the furniture's general footprint.
 */

import { exploreInput } from "./exploreInput";

const BOUNDS = { minX: -4.0, maxX: 4.0, minZ: -9.6, maxZ: -0.6 };
const EYE = 1.55;

export function ExploreControls() {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0);
  const keys = useRef<Record<string, boolean>>({});
  const vel = useRef(new THREE.Vector3());

  useEffect(() => {
    // start from wherever the tour left the camera
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    yaw.current = Math.atan2(-dir.x, -dir.z);
    pitch.current = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
    camera.rotation.order = "YXZ";

    const el = gl.domElement;
    let dragging = false;
    let lx = 0, ly = 0;
    const down = (e: PointerEvent) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const s = e.pointerType === "touch" ? 0.006 : 0.0042;
      yaw.current += (e.clientX - lx) * s;
      pitch.current = THREE.MathUtils.clamp(pitch.current + (e.clientY - ly) * s * 0.8, -0.7, 0.6);
      lx = e.clientX;
      ly = e.clientY;
    };
    const up = () => (dragging = false);
    const kd = (e: KeyboardEvent) => (keys.current[e.key.toLowerCase()] = true);
    const ku = (e: KeyboardEvent) => (keys.current[e.key.toLowerCase()] = false);
    el.style.touchAction = "none";
    el.style.cursor = "grab";
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      el.style.cursor = "";
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [camera, gl]);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const k = keys.current;
    const fwd = (k["w"] || k["arrowup"] ? 1 : 0) + exploreInput.f - ((k["s"] || k["arrowdown"] ? 1 : 0) + exploreInput.b);
    const side = (k["d"] || k["arrowright"] ? 1 : 0) + exploreInput.r - ((k["a"] || k["arrowleft"] ? 1 : 0) + exploreInput.l);

    // walking speed with gentle acceleration
    const target = new THREE.Vector3(
      Math.sin(yaw.current) * -fwd + Math.cos(yaw.current) * side,
      0,
      Math.cos(yaw.current) * -fwd - Math.sin(yaw.current) * side,
    );
    if (target.lengthSq() > 1) target.normalize();
    target.multiplyScalar(1.7);
    vel.current.lerp(target, 1 - Math.exp(-8 * d));

    const p = camera.position;
    p.x = THREE.MathUtils.clamp(p.x + vel.current.x * d, BOUNDS.minX, BOUNDS.maxX);
    p.z = THREE.MathUtils.clamp(p.z + vel.current.z * d, BOUNDS.minZ, BOUNDS.maxZ);
    // settle to eye height with a soft walking bob
    const moving = vel.current.length();
    const bob = Math.sin(state.clock.elapsedTime * 7) * 0.018 * Math.min(1, moving);
    p.y = THREE.MathUtils.damp(p.y, EYE + bob, 6, d);

    camera.rotation.order = "YXZ";
    camera.rotation.x = pitch.current;
    camera.rotation.y = yaw.current;
  });

  return null;
}
