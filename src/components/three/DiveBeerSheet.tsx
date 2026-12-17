"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { Beer } from "@/data/beers";
import { RIG } from "@/lib/rig";

interface DiveBeerSheetProps {
  beer: Beer;
  isMobile: boolean;
}

const VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = `
  uniform float uDive;
  uniform float uDeep;
  uniform float uTime;
  uniform float uFront;
  uniform vec3 uBeer;
  uniform vec3 uDark;
  uniform vec3 uFoam;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    if (uDive <= 0.002) discard;
    float y = vUv.y * 2.0 - 1.0;
    float x = vUv.x * 2.0 - 1.0;

    float level = -1.12 + 2.38 * uDive;
    float surface = level
      + 0.014 * sin(6.0 * x + uTime * 1.6)
      + 0.008 * sin(15.0 * x - uTime * 2.1)
      + 0.004 * sin(31.0 * x + uTime * 3.0);

    float foamBand = 0.06 + 0.025 * noise(vec2(x * 12.0, uTime * 0.8));
    if (y > surface + foamBand) discard;

    if (y > surface - foamBand * 0.35) {
      float cells = noise(vec2(x * 38.0, (y - surface) * 45.0 + uTime));
      vec3 fCol = mix(uFoam * 0.92, uFoam, cells);
      float edgeAlpha = smoothstep(surface + foamBand, surface + foamBand * 0.2, y);
      gl_FragColor = vec4(fCol, edgeAlpha * mix(0.96, 0.98, uFront));
      return;
    }

    float depth = clamp(surface - y, 0.0, 2.0);
    vec3 glow = mix(uBeer * 1.35, uBeer, smoothstep(0.0, 0.45, depth));
    vec3 col = mix(glow, uBeer * 0.42, smoothstep(0.35, 1.45, depth));

    // Slanted light shafts
    float shaft = sin((x + y * 0.55) * 9.0 + uTime * 0.6) * 0.5 + 0.5;
    col += uBeer * 0.22 * shaft * (1.0 - smoothstep(0.0, 1.2, depth));
    col = mix(col, uDark * 0.35, uDeep);

    float alpha = mix(0.94, 0.28 + 0.14 * shaft, uFront);
    gl_FragColor = vec4(col, alpha * smoothstep(0.0, 0.08, uDive));
  }
`;

export function DiveBeerSheet({ beer, isMobile }: DiveBeerSheetProps) {
  const { viewport } = useThree();
  const backMat = useRef<THREE.ShaderMaterial>(null);
  const frontMat = useRef<THREE.ShaderMaterial>(null);
  const bubblesRef = useRef<THREE.Points>(null);

  const uniformsBack = useMemo(
    () => ({
      uDive: { value: 0 },
      uDeep: { value: 0 },
      uTime: { value: 0 },
      uFront: { value: 0 },
      uBeer: { value: new THREE.Color(beer.colours.liquid) },
      uDark: { value: new THREE.Color(beer.colours.deep) },
      uFoam: { value: new THREE.Color(beer.colours.foam) },
    }),
    []
  );

  const uniformsFront = useMemo(
    () => ({
      uDive: { value: 0 },
      uDeep: { value: 0 },
      uTime: { value: 0 },
      uFront: { value: 1 },
      uBeer: { value: new THREE.Color(beer.colours.liquid) },
      uDark: { value: new THREE.Color(beer.colours.deep) },
      uFoam: { value: new THREE.Color(beer.colours.foam) },
    }),
    []
  );

  const bubbleCount = isMobile ? 160 : 300;
  const bubbleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(bubbleCount * 3);
    for (let i = 0; i < bubbleCount; i++) {
      pos[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 9;
      pos[i * 3 + 1] = (((i * 41) % 100) / 100 - 0.5) * 6;
      pos[i * 3 + 2] = (((i * 29) % 100) / 100 - 0.5) * 3;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [bubbleCount]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const beerCol = new THREE.Color(beer.colours.liquid);
    const darkCol = new THREE.Color(beer.colours.deep);
    const foamCol = new THREE.Color(beer.colours.foam);

    for (const mat of [backMat.current, frontMat.current]) {
      if (!mat) continue;
      mat.uniforms.uDive.value = RIG.progress.dive;
      mat.uniforms.uDeep.value = RIG.progress.deep;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uBeer.value.copy(beerCol);
      mat.uniforms.uDark.value.copy(darkCol);
      mat.uniforms.uFoam.value.copy(foamCol);
    }

    if (bubblesRef.current) {
      const show = RIG.progress.dive > 0.08 || RIG.progress.bubbles > 0.05;
      bubblesRef.current.visible = show;
      if (show) {
        const attr = bubbleGeo.getAttribute("position") as THREE.BufferAttribute;
        const speed = 0.9 + Math.min(4, Math.abs(RIG.vel) / 500);
        for (let i = 0; i < bubbleCount; i++) {
          let y = attr.getY(i) + dt * speed * (0.6 + (i % 5) * 0.15);
          if (y > 3) y = -3;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      }
    }
  });

  return (
    <>
      <mesh position={[0, 0, -4.5]}>
        <planeGeometry args={[viewport.width * 2.1, viewport.height * 2.1]} />
        <shaderMaterial
          ref={backMat}
          vertexShader={VERT}
          fragmentShader={FRAG}
          uniforms={uniformsBack}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, 1.5]}>
        <planeGeometry args={[viewport.width * 1.4, viewport.height * 1.4]} />
        <shaderMaterial
          ref={frontMat}
          vertexShader={VERT}
          fragmentShader={FRAG}
          uniforms={uniformsFront}
          transparent
          depthWrite={false}
        />
      </mesh>
      <points ref={bubblesRef} geometry={bubbleGeo}>
        <pointsMaterial
          color="#fff9eb"
          size={0.045}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </points>
    </>
  );
}
