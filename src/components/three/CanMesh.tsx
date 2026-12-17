"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { Beer } from "@/data/beers";
import { RIG } from "@/lib/rig";

export const CAN_HEIGHT = 1.68;
export const CAN_RADIUS = 0.335;

interface CanMeshProps {
  beer: Beer;
  labelTexture: THREE.Texture | null;
  condensationMaps: {
    normalMap: THREE.Texture;
    dataMap: THREE.Texture;
    mistMap: THREE.Texture;
  } | null;
  index: number;
  groupRef?: (el: THREE.Group | null) => void;
}

export function CanMesh({
  beer,
  labelTexture,
  condensationMaps,
  groupRef,
}: CanMeshProps) {
  const localRef = useRef<THREE.Group | null>(null);
  const shaderUniforms = useRef({
    uSpot: { value: 0 },
    uLitRow: { value: 0.5 },
    uFrost: { value: 0 },
  });

  const { labelGeo, bottomGeo, shoulderGeo, metalGeo, tabGeo, shadowTex } = useMemo(() => {
    // 1. Label wall cylinder: open-ended, rotated by PI so u=0.5 (front) faces +Z
    const labelH = 1.32;
    const lGeo = new THREE.CylinderGeometry(CAN_RADIUS, CAN_RADIUS, labelH, 64, 1, true);
    lGeo.rotateY(Math.PI);

    // 2a. Bottom taper (no overlapping middle wall -> zero z-fighting)
    const botPts = [
      new THREE.Vector2(0, -CAN_HEIGHT * 0.5),
      new THREE.Vector2(CAN_RADIUS * 0.84, -CAN_HEIGHT * 0.5),
      new THREE.Vector2(CAN_RADIUS * 0.94, -CAN_HEIGHT * 0.46),
      new THREE.Vector2(CAN_RADIUS, -labelH * 0.5),
    ];
    const bGeo = new THREE.LatheGeometry(botPts, 64);

    // 2b. Top shoulder taper
    const topPts = [
      new THREE.Vector2(CAN_RADIUS, labelH * 0.5),
      new THREE.Vector2(CAN_RADIUS * 0.92, CAN_HEIGHT * 0.44),
      new THREE.Vector2(CAN_RADIUS * 0.84, CAN_HEIGHT * 0.48),
      new THREE.Vector2(CAN_RADIUS * 0.84, CAN_HEIGHT * 0.5),
    ];
    const sGeo = new THREE.LatheGeometry(topPts, 64);

    // 3. Top lid + countersink + bottom base
    const mPts = [
      new THREE.Vector2(0, CAN_HEIGHT * 0.47),
      new THREE.Vector2(CAN_RADIUS * 0.78, CAN_HEIGHT * 0.47),
      new THREE.Vector2(CAN_RADIUS * 0.84, CAN_HEIGHT * 0.505),
      new THREE.Vector2(CAN_RADIUS * 0.86, CAN_HEIGHT * 0.5),
      new THREE.Vector2(CAN_RADIUS * 0.82, CAN_HEIGHT * 0.48),
    ];
    const mGeo = new THREE.LatheGeometry(mPts, 48);

    // 4. Pull tab
    const tGeo = new THREE.BoxGeometry(0.11, 0.015, 0.19);
    tGeo.translate(0, CAN_HEIGHT * 0.488, 0.04);

    // 5. Radial shadow texture
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(22,18,14,0.34)");
    grad.addColorStop(0.55, "rgba(22,18,14,0.12)");
    grad.addColorStop(1, "rgba(22,18,14,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const sTex = new THREE.CanvasTexture(c);

    return {
      labelGeo: lGeo,
      bottomGeo: bGeo,
      shoulderGeo: sGeo,
      metalGeo: mGeo,
      tabGeo: tGeo,
      shadowTex: sTex,
    };
  }, []);

  const labelMaterial = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(labelTexture ? "#ffffff" : beer.colours.can),
      map: labelTexture ?? undefined,
      metalness: 0.15,
      roughness: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      normalMap: condensationMaps?.normalMap ?? undefined,
      normalScale: new THREE.Vector2(0, 0),
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSpot = shaderUniforms.current.uSpot;
      shader.uniforms.uLitRow = shaderUniforms.current.uLitRow;
      shader.uniforms.uFrost = shaderUniforms.current.uFrost;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
           varying vec2 vLabelUv;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vLabelUv = uv;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
           uniform float uSpot;
           uniform float uLitRow;
           uniform float uFrost;
           varying vec2 vLabelUv;`
        )
        .replace(
          "#include <dithering_fragment>",
          `
          // Read-the-can spotlight band
          if (uSpot > 0.001) {
            float dist = abs(vLabelUv.y - uLitRow);
            float band = exp(-(dist * dist) / (2.0 * 0.032 * 0.032));
            float spill = exp(-(dist * dist) / (2.0 * 0.14 * 0.14)) * 0.22;
            float factor = mix(1.0, 0.12 + band * 1.15 + spill, uSpot);
            gl_FragColor.rgb *= factor;
            gl_FragColor.rgb += vec3(1.0, 0.55, 0.2) * band * 0.18 * uSpot;
          }
          // Frost mist brightening
          if (uFrost > 0.001) {
            gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.86, 0.93, 0.98), uFrost * 0.14);
          }
          #include <dithering_fragment>`
        );
    };
    mat.customProgramCacheKey = () =>
      `kilnhouse-label-${mat.map ? "map" : "nomap"}-${mat.normalMap ? "nrm" : "nonrm"}`;
    return mat;
  }, [beer.colours.can, condensationMaps, labelTexture]);

  useEffect(() => {
    if (labelTexture) {
      labelMaterial.map = labelTexture;
      labelMaterial.needsUpdate = true;
    }
  }, [labelTexture, labelMaterial]);

  useEffect(() => {
    if (condensationMaps) {
      labelMaterial.normalMap = condensationMaps.normalMap;
      labelMaterial.needsUpdate = true;
    }
  }, [condensationMaps, labelMaterial]);

  useFrame(() => {
    shaderUniforms.current.uSpot.value = RIG.progress.spot;
    shaderUniforms.current.uLitRow.value = RIG.litRow;
    shaderUniforms.current.uFrost.value = RIG.progress.frost;
    const ns = RIG.progress.frost * 0.95;
    labelMaterial.normalScale.set(ns, ns);
    labelMaterial.roughness = 0.24 - RIG.progress.frost * 0.1;
  });

  return (
    <group
      ref={(el) => {
        localRef.current = el;
        groupRef?.(el);
      }}
    >
      {/* Label wall */}
      <mesh geometry={labelGeo} material={labelMaterial} />

      {/* Aluminium bottom & shoulder */}
      <mesh geometry={bottomGeo}>
        <meshStandardMaterial color={beer.colours.lid} metalness={0.94} roughness={0.22} />
      </mesh>
      <mesh geometry={shoulderGeo}>
        <meshStandardMaterial color={beer.colours.lid} metalness={0.94} roughness={0.22} />
      </mesh>

      {/* Top lid */}
      <mesh geometry={metalGeo}>
        <meshStandardMaterial color={beer.colours.lid} metalness={0.96} roughness={0.22} />
      </mesh>

      {/* Pull tab */}
      <mesh geometry={tabGeo}>
        <meshStandardMaterial color={beer.colours.lid} metalness={0.96} roughness={0.24} />
      </mesh>

      {/* Soft ground shadow */}
      <mesh position={[0, -CAN_HEIGHT * 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.25, 1.25]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.85} />
      </mesh>
    </group>
  );
}
