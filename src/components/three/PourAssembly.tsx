"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { Beer } from "@/data/beers";
import { RIG } from "@/lib/rig";

interface PourAssemblyProps {
  beer: Beer;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function PourAssembly({ beer }: PourAssemblyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const poolRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  const { glassGeo, liquidGeo, foamGeo, streamGeo } = useMemo(() => {
    // Pint glass profile (height 1.0 unit, normalized)
    const gPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.24, 0),
      new THREE.Vector2(0.25, 0.08),
      new THREE.Vector2(0.32, 0.56),
      new THREE.Vector2(0.35, 0.88),
      new THREE.Vector2(0.365, 0.99),
      new THREE.Vector2(0.35, 1.0),
      new THREE.Vector2(0.33, 0.99),
      new THREE.Vector2(0.3, 0.56),
      new THREE.Vector2(0.22, 0.075),
      new THREE.Vector2(0, 0.075),
    ];
    const gGeo = new THREE.LatheGeometry(gPts, 48);

    const lGeo = new THREE.CylinderGeometry(0.31, 0.22, 1, 36);
    lGeo.translate(0, 0.5, 0);

    const fGeo = new THREE.CylinderGeometry(0.325, 0.31, 1, 36);
    fGeo.translate(0, 0.5, 0);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 1.35, 0),
      new THREE.Vector3(0.22, 1.18, 0),
      new THREE.Vector3(0.06, 0.85, 0),
      new THREE.Vector3(0.0, 0.25, 0),
    ]);
    const sGeo = new THREE.TubeGeometry(curve, 24, 0.026, 12, false);

    return { glassGeo: gGeo, liquidGeo: lGeo, foamGeo: fGeo, streamGeo: sGeo };
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;
    const gVis = RIG.progress.glass;
    groupRef.current.visible = gVis > 0.01;
    if (!groupRef.current.visible) return;

    const scale = RIG.pour.gs * viewport.height;
    groupRef.current.position.set(
      RIG.pour.gx * viewport.width,
      RIG.pour.gy * viewport.height - (1 - gVis) * 1.4,
      0
    );
    groupRef.current.scale.setScalar(scale);

    const pour = RIG.progress.pour;
    const fill = smoothstep(0.12, 0.8, pour);
    const liquidH = 0.075 + 0.76 * fill;
    const head = smoothstep(0.32, 0.96, pour) * 0.13;
    const flow = pour > 0.075 && pour < 0.86 ? 1 : 0;

    if (liquidRef.current) {
      liquidRef.current.visible = fill > 0.005;
      liquidRef.current.position.y = 0.07;
      liquidRef.current.scale.set(1, Math.max(0.01, liquidH - 0.07), 1);
    }

    if (foamRef.current) {
      foamRef.current.visible = head > 0.005;
      foamRef.current.position.y = liquidH;
      foamRef.current.scale.set(1, Math.max(0.01, head), 1);
    }

    if (streamRef.current) {
      streamRef.current.visible = flow > 0.5 && RIG.progress.lock > 0.5;
    }

    if (poolRef.current) {
      const mat = poolRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.34 * fill;
      poolRef.current.scale.setScalar(0.6 + fill * 0.8);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Pint glass */}
      <mesh geometry={glassGeo}>
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.28}
          roughness={0.05}
          metalness={0.1}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>

      {/* Beer liquid */}
      <mesh ref={liquidRef} geometry={liquidGeo}>
        <meshStandardMaterial color={beer.colours.liquid} roughness={0.15} metalness={0.05} />
      </mesh>

      {/* Foam head */}
      <mesh ref={foamRef} geometry={foamGeo}>
        <meshStandardMaterial color={beer.colours.foam} roughness={0.85} />
      </mesh>

      {/* Pouring stream */}
      <mesh ref={streamRef} geometry={streamGeo}>
        <meshStandardMaterial color={beer.colours.liquid} roughness={0.12} transparent opacity={0.9} />
      </mesh>

      {/* Counter glow pool */}
      <mesh ref={poolRef} position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.6, 32]} />
        <meshBasicMaterial color={beer.colours.accent} transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
