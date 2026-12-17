"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { Beer, IngredientType } from "@/data/beers";
import { RIG } from "@/lib/rig";

export function createIngredientGeometry(type: IngredientType | "leaf"): THREE.BufferGeometry {
  switch (type) {
    case "hop":
      return new THREE.ConeGeometry(0.11, 0.24, 7);
    case "grapefruit":
    case "lime":
    case "lemon":
      return new THREE.CylinderGeometry(0.14, 0.14, 0.055, 18);
    case "mango":
      return new THREE.SphereGeometry(0.13, 16, 12);
    case "bean":
    case "nib":
      return new THREE.SphereGeometry(0.09, 12, 10);
    case "salt":
      return new THREE.OctahedronGeometry(0.1, 0);
    case "kokum":
    case "berry":
      return new THREE.DodecahedronGeometry(0.11, 1);
    case "leaf":
      return new THREE.PlaneGeometry(0.16, 0.26);
    default:
      return new THREE.CapsuleGeometry(0.05, 0.12, 4, 8);
  }
}

export function getIngredientColor(type: IngredientType | "leaf", fallback: string): string {
  switch (type) {
    case "hop":
      return "#67a344";
    case "grapefruit":
      return "#f26b3a";
    case "lime":
      return "#4fb348";
    case "lemon":
      return "#f5cf36";
    case "mango":
      return "#ff9e22";
    case "bean":
      return "#4a2c18";
    case "nib":
      return "#5c3822";
    case "salt":
      return "#ffb8d1";
    case "kokum":
      return "#7d1f5f";
    case "berry":
      return "#c92a76";
    case "leaf":
      return "#3f7d20";
    default:
      return fallback || "#e3b764";
  }
}

interface HeroGarnishProps {
  beer: Beer;
  active: boolean;
}

export function HeroGarnish({ beer, active }: HeroGarnishProps) {
  const groupRef = useRef<THREE.Group>(null);
  const faceRef = useRef<THREE.Group>(null);
  const pupilL = useRef<THREE.Mesh>(null);
  const pupilR = useRef<THREE.Mesh>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);

  const slots = useMemo(() => {
    const [ing0, ing1] = beer.ingredients;
    return [
      { type: ing0, pos: [-0.95, 0.45, -0.2], scale: 1.45, phase: 0.2 },
      { type: ing0, pos: [0.92, -0.38, 0.35], scale: 1.55, phase: 1.4, isCharacter: true },
      { type: ing1, pos: [-0.72, -0.45, 0.25], scale: 0.85, phase: 2.1 },
      { type: ing1, pos: [0.76, 0.48, -0.1], scale: 0.8, phase: 3.3 },
      { type: ing1, pos: [0.35, -0.68, 0.1], scale: 0.72, phase: 4.5 },
      { type: "leaf" as const, pos: [-1.1, 0.1, -0.4], scale: 1.0, phase: 0.9 },
      { type: "leaf" as const, pos: [1.08, 0.18, -0.35], scale: 0.9, phase: 2.6 },
      { type: "leaf" as const, pos: [-0.45, 0.72, -0.3], scale: 0.85, phase: 3.9 },
      { type: "leaf" as const, pos: [0.48, 0.65, 0.15], scale: 0.8, phase: 5.1 },
    ];
  }, [beer.ingredients]);

  const geos = useMemo(() => {
    const map = new Map<string, THREE.BufferGeometry>();
    slots.forEach((s) => {
      if (!map.has(s.type)) {
        map.set(s.type, createIngredientGeometry(s.type));
      }
    });
    return map;
  }, [slots]);

  useFrame((state, dt) => {
    if (!groupRef.current) return;
    const heroVis = active ? Math.max(0, 1 - RIG.progress.story * 2.2) * RIG.progress.intro : 0;
    groupRef.current.visible = heroVis > 0.01;
    if (!groupRef.current.visible) return;

    const t = state.clock.elapsedTime;
    const spread = 1 + RIG.progress.story * 1.4;
    groupRef.current.children.forEach((child, idx) => {
      const slot = slots[idx];
      if (!slot) return;
      child.position.set(
        slot.pos[0] * spread + RIG.pointerX * 0.12 * (idx % 2 === 0 ? 1 : -0.8),
        slot.pos[1] * spread + Math.sin(t * 1.4 + slot.phase) * 0.045 + RIG.pointerY * 0.08,
        slot.pos[2]
      );
      if (!slot.isCharacter) {
        child.rotation.x += dt * 0.45;
        child.rotation.y += dt * 0.55;
      }
      const s = slot.scale * heroVis;
      child.scale.setScalar(s);
    });

    if (faceRef.current) {
      faceRef.current.lookAt(state.camera.position);
    }
    const px = THREE.MathUtils.clamp(RIG.pointerX * 0.018, -0.02, 0.02);
    const py = THREE.MathUtils.clamp(RIG.pointerY * 0.018, -0.02, 0.02);
    pupilL.current?.position.set(px, py, 0.01);
    pupilR.current?.position.set(px, py, 0.01);

    // Periodic blink every ~3.4s
    const blinkCycle = t % 3.4;
    const blinkScale = blinkCycle < 0.14 ? 0.15 : 1;
    eyeL.current?.scale.set(1, blinkScale, 1);
    eyeR.current?.scale.set(1, blinkScale, 1);
  });

  return (
    <group ref={groupRef}>
      {slots.map((slot, idx) => {
        const geo = geos.get(slot.type)!;
        const col = getIngredientColor(slot.type, beer.colours.accent);
        return (
          <group key={idx} position={slot.pos as [number, number, number]}>
            <mesh geometry={geo}>
              <meshStandardMaterial
                color={col}
                roughness={0.45}
                metalness={0.05}
                side={slot.type === "leaf" ? THREE.DoubleSide : THREE.FrontSide}
              />
            </mesh>
            {slot.isCharacter ? (
              <group ref={faceRef} position={[0, 0, 0.16]}>
                {/* Left eye */}
                <group ref={eyeL} position={[-0.045, 0.03, 0]}>
                  <mesh>
                    <circleGeometry args={[0.032, 16]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                  <mesh ref={pupilL} position={[0, 0, 0.01]}>
                    <circleGeometry args={[0.015, 12]} />
                    <meshBasicMaterial color="#16120e" />
                  </mesh>
                </group>
                {/* Right eye */}
                <group ref={eyeR} position={[0.045, 0.03, 0]}>
                  <mesh>
                    <circleGeometry args={[0.032, 16]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                  <mesh ref={pupilR} position={[0, 0, 0.01]}>
                    <circleGeometry args={[0.015, 12]} />
                    <meshBasicMaterial color="#16120e" />
                  </mesh>
                </group>
                {/* Smile */}
                <mesh position={[0, -0.032, 0]} rotation={[0, 0, Math.PI]}>
                  <ringGeometry args={[0.02, 0.032, 16, 1, 0, Math.PI]} />
                  <meshBasicMaterial color="#16120e" side={THREE.DoubleSide} />
                </mesh>
                {/* Blush */}
                <mesh position={[-0.072, -0.01, 0]}>
                  <circleGeometry args={[0.018, 12]} />
                  <meshBasicMaterial color="#ff7a8a" transparent opacity={0.75} />
                </mesh>
                <mesh position={[0.072, -0.01, 0]}>
                  <circleGeometry args={[0.018, 12]} />
                  <meshBasicMaterial color="#ff7a8a" transparent opacity={0.75} />
                </mesh>
              </group>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}

interface IngredientStormProps {
  beer: Beer;
  isMobile: boolean;
}

export function IngredientStorm({ beer, isMobile }: IngredientStormProps) {
  const orbitCount = isMobile ? 4 : 6;
  const stormCount = isMobile ? 6 : 12;
  const total = orbitCount + stormCount;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const windPhase = useRef(0);
  const wind = useRef(1);

  const geo = useMemo(() => createIngredientGeometry(beer.ingredients[0]), [beer.ingredients]);
  const color = useMemo(
    () => getIngredientColor(beer.ingredients[0], beer.colours.accent),
    [beer.ingredients, beer.colours.accent]
  );

  const seeds = useMemo(
    () =>
      Array.from({ length: total }, (_, i) => ({
        angle0: (i / total) * Math.PI * 2,
        r: 0.65 + ((i * 37) % 100) / 80,
        y0: (((i * 53) % 100) / 100 - 0.5) * 3.8,
        speed: 0.6 + ((i * 19) % 10) * 0.1,
        varScale: 0.75 + ((i * 23) % 10) * 0.06,
      })),
    [total]
  );

  useFrame((_, dt) => {
    if (!meshRef.current) return;
    const burst = RIG.progress.burst;
    meshRef.current.visible = burst > 0.01;
    if (!meshRef.current.visible) return;

    const targetWind = 1 + Math.min(2.6, Math.abs(RIG.vel) / 650);
    const rate = targetWind > wind.current ? 5 : 1.4;
    wind.current += (targetWind - wind.current) * (1 - Math.exp(-rate * dt));
    windPhase.current += wind.current * dt;

    for (let i = 0; i < total; i++) {
      const s = seeds[i];
      const isOrbit = i < orbitCount;
      const angle = s.angle0 + RIG.progress.orbit * s.speed * Math.PI * 1.4 + windPhase.current * 0.65;
      const radius = isOrbit ? 0.55 + s.r * 0.45 : 1.3 + s.r * 1.6;
      const y = isOrbit
        ? Math.sin(angle * 1.5 + s.angle0) * 0.65
        : ((((s.y0 + windPhase.current * 0.55 + 2.2) % 4.4) + 4.4) % 4.4) - 2.2;

      dummy.position.set(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius * (isOrbit ? 1 : 0.7)
      );
      dummy.rotation.set(angle * 0.8, angle * 1.2, s.angle0 + windPhase.current);
      dummy.scale.setScalar(s.varScale * burst * (isOrbit ? 0.9 : 1.15));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geo, undefined, total]} frustumCulled={false}>
      <meshStandardMaterial color={color} roughness={0.42} metalness={0.08} />
    </instancedMesh>
  );
}
